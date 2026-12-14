import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { PrismaClient, RoleName } from '@prisma/client';

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'naftal_super_secret_key_2026';

// إنشاء مجلد لحفظ الصور المرفوعة تلقائياً
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // حد أقصى 5 ميجابايت للصورة
});

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadDir));

interface AuthRequest extends Request {
  user?: { userId: number; role: string; stationId?: number | null };
}

const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) {
    res.status(401).json({ error: 'Accès non autorisé (Token manquant)' });
    return;
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      res.status(403).json({ error: 'Token invalide ou expiré' });
      return;
    }
    req.user = decoded as { userId: number; role: string; stationId?: number | null };
    next();
  });
};

// 1. فحص حالة السيرفر وقاعدة البيانات
app.get('/api/health', async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'OK', message: 'MY NAFTAL Backend & Database are running!' });
  } catch (error) {
    res.status(500).json({ status: 'ERROR', error: 'Database connection failed' });
  }
});

// 2. مسار رفع الصور الميدانية
app.post('/api/upload', authenticateToken, upload.single('photo'), (req: AuthRequest, res: Response) => {
  if (!req.file) {
    res.status(400).json({ error: 'Aucun fichier image envoyé' });
    return;
  }
  const fileUrl = `http://localhost:${PORT}/uploads/${req.file.filename}`;
  res.status(201).json({ url: fileUrl });
});

// 3. تسجيل الدخول
app.post('/api/auth/login', async (req: Request, res: Response) => {
  try {
    const { identifier, email, password } = req.body;
    const loginValue = identifier || email;

    if (!loginValue || !password) {
      res.status(400).json({ error: 'Identifiant et mot de passe requis' });
      return;
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: loginValue }, { matricule: loginValue }],
        isActive: true,
      },
      include: { role: true, station: true },
    });

    if (!user) {
      res.status(401).json({ error: 'Utilisateur introuvable ou compte désactivé' });
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      res.status(401).json({ error: 'Mot de passe incorrect' });
      return;
    }

    const token = jwt.sign(
      { userId: user.id, role: user.role.name, stationId: user.stationId },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        matricule: user.matricule,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role.name,
        station: user.station,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la connexion' });
  }
});

// 4. إدارة المحطات
app.get('/api/stations', authenticateToken, async (_req: AuthRequest, res: Response) => {
  const stations = await prisma.station.findMany({
    where: { isActive: true },
    orderBy: { code: 'asc' },
  });
  res.json(stations);
});

app.post('/api/stations', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { code, name, wilaya, address, phone } = req.body;
    const station = await prisma.station.create({
      data: { code, name, wilaya, address, phone },
    });
    res.status(201).json(station);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la création de la station (Code déjà existant)' });
  }
});

// 5. جلب بنود التفتيش الـ 33 والأقسام
app.get('/api/checklist-items', authenticateToken, async (_req: AuthRequest, res: Response) => {
  const items = await prisma.checklistItem.findMany({ orderBy: { orderIndex: 'asc' } });
  res.json(items);
});

app.get('/api/departments', authenticateToken, async (_req: AuthRequest, res: Response) => {
  const departments = await prisma.department.findMany();
  res.json(departments);
});

// 6. إدارة عمليات التفتيش (Inspections)
app.get('/api/inspections', authenticateToken, async (_req: AuthRequest, res: Response) => {
  const inspections = await prisma.inspection.findMany({
    include: {
      station: true,
      inspector: { select: { id: true, firstName: true, lastName: true, matricule: true } },
      results: { include: { checklistItem: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json(inspections);
});

app.post('/api/inspections', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const {
      stationId,
      status,
      globalLevel,
      immediateActionsReq,
      immediateActionsDesc,
      sectionObservations,
      signatureData,
      results,
    } = req.body;

    const reference = `INSP-${new Date().getFullYear()}-${Date.now().toString().slice(-5)}`;

    const inspection = await prisma.inspection.create({
      data: {
        reference,
        stationId: Number(stationId),
        inspectorId: req.user!.userId,
        status: status || 'SOUMIS',
        globalLevel,
        immediateActionsReq: Boolean(immediateActionsReq),
        immediateActionsDesc,
        sectionObservations,
        signatureData,
        results: results
          ? {
              create: results.map((r: any) => ({
                checklistItemId: Number(r.checklistItemId),
                statusValue: r.statusValue,
                detailedDesc: r.detailedDesc,
                comment: r.comment,
                isAnomaly: Boolean(r.isAnomaly),
                recommendedActions: r.recommendedActions,
              })),
            }
          : undefined,
      },
      include: { station: true, results: true },
    });

    res.status(201).json(inspection);
  } catch (error) {
    res.status(500).json({ error: "Erreur lors de la création de l'inspection" });
  }
});

// 7. إدارة التبليغات عن المشاكل (Findings) وسير عمل المعالجة
app.get('/api/findings', authenticateToken, async (_req: AuthRequest, res: Response) => {
  const findings = await prisma.finding.findMany({
    include: {
      station: true,
      department: true,
      reporter: { select: { id: true, firstName: true, lastName: true } },
      assignments: { include: { assignedTo: { select: { firstName: true, lastName: true } } } },
      interventions: true,
      attachments: true,
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json(findings);
});

app.post('/api/findings', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { stationId, departmentId, title, description, priority, photoUrl } = req.body;
    const reference = `ANOM-${new Date().getFullYear()}-${Date.now().toString().slice(-5)}`;

    const finding = await prisma.finding.create({
      data: {
        reference,
        stationId: Number(stationId),
        reporterId: req.user!.userId,
        departmentId: Number(departmentId),
        title,
        description,
        priority: priority || 'MOYENNE',
        attachments: photoUrl
          ? {
              create: {
                fileName: 'photo-signalement.jpg',
                fileUrl: photoUrl,
                fileType: 'IMAGE',
                uploadedById: req.user!.userId,
              },
            }
          : undefined,
      },
      include: { station: true, department: true, attachments: true },
    });

    res.status(201).json(finding);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la création du signalement' });
  }
});

app.patch('/api/findings/:id/status', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const findingId = Number(req.params.id);
    const { status, rejectionReason } = req.body;

    const updated = await prisma.finding.update({
      where: { id: findingId },
      data: {
        status,
        rejectionReason: status === 'REJETE' ? rejectionReason : undefined,
      },
      include: { station: true, department: true },
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la mise à jour du statut' });
  }
});

app.post('/api/findings/:id/interventions', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const findingId = Number(req.params.id);
    const { technicalReport, isResolved, photoUrl } = req.body;

    const intervention = await prisma.intervention.create({
      data: {
        findingId,
        technicianId: req.user!.userId,
        technicalReport,
        isResolved: Boolean(isResolved),
        attachments: photoUrl
          ? {
              create: {
                fileName: 'photo-intervention.jpg',
                fileUrl: photoUrl,
                fileType: 'IMAGE',
                uploadedById: req.user!.userId,
              },
            }
          : undefined,
      },
    });

    await prisma.finding.update({
      where: { id: findingId },
      data: { status: isResolved ? 'RESOLU' : 'EN_COURS' },
    });

    res.status(201).json(intervention);
  } catch (error) {
    res.status(500).json({ error: "Erreur lors de l'enregistrement de l'intervention" });
  }
});

// 8. إدارة المستخدمين (Administrateur)
app.get('/api/users', authenticateToken, async (_req: AuthRequest, res: Response) => {
  const users = await prisma.user.findMany({
    include: { role: true, station: true },
    orderBy: { id: 'asc' },
  });
  res.json(users.map(({ passwordHash, ...u }) => u));
});

app.post('/api/users', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { matricule, firstName, lastName, email, password, roleName, stationId } = req.body;
    const roleRecord = await prisma.role.findUnique({ where: { name: roleName as RoleName } });
    if (!roleRecord) {
      res.status(400).json({ error: 'Rôle invalide' });
      return;
    }
    const passwordHash = await bcrypt.hash(password || 'Naftal@2026', 10);
    const newUser = await prisma.user.create({
      data: {
        matricule,
        firstName,
        lastName,
        email,
        passwordHash,
        roleId: roleRecord.id,
        stationId: stationId ? Number(stationId) : null,
      },
      include: { role: true, station: true },
    });
    const { passwordHash: _, ...safeUser } = newUser;
    res.status(201).json(safeUser);
  } catch (error) {
    res.status(500).json({ error: "Erreur lors de la création de l'utilisateur (Email ou Matricule existant)" });
  }
});

app.patch('/api/users/:id/toggle', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const userId = Number(req.params.id);
    const existing = await prisma.user.findUnique({ where: { id: userId } });
    if (!existing) {
      res.status(404).json({ error: 'Utilisateur introuvable' });
      return;
    }
    const updated = await prisma.user.update({
      where: { id: userId },
      data: { isActive: !existing.isActive },
    });
    res.json({ id: updated.id, isActive: updated.isActive });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la modification du statut du compte' });
  }
});

// 9. إحصائيات لوحة القيادة المتقدمة (Dashboard KPIs & Analytics)
app.get('/api/dashboard/stats', authenticateToken, async (_req: AuthRequest, res: Response) => {
  const [
    totalStations,
    totalInspections,
    totalFindings,
    openFindings,
    urgentFindings,
    resolvedFindings,
    satisfaisantCount,
    aAmeliorerCount,
    critiqueCount,
  ] = await Promise.all([
    prisma.station.count({ where: { isActive: true } }),
    prisma.inspection.count(),
    prisma.finding.count(),
    prisma.finding.count({ where: { status: { notIn: ['CLOTURE', 'REJETE', 'RESOLU'] } } }),
    prisma.finding.count({ where: { priority: 'URGENTE', status: { notIn: ['CLOTURE', 'REJETE', 'RESOLU'] } } }),
    prisma.finding.count({ where: { status: { in: ['RESOLU', 'CLOTURE'] } } }),
    prisma.inspection.count({ where: { globalLevel: 'SATISFAISANT' } }),
    prisma.inspection.count({ where: { globalLevel: 'A_AMELIORER' } }),
    prisma.inspection.count({ where: { globalLevel: 'CRITIQUE' } }),
  ]);

  res.json({
    totalStations,
    totalInspections,
    totalFindings,
    openFindings,
    urgentFindings,
    resolvedFindings,
    inspectionLevels: {
      SATISFAISANT: satisfaisantCount,
      A_AMELIORER: aAmeliorerCount,
      CRITIQUE: critiqueCount,
    },
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
}); 