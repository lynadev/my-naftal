import { useState, useEffect, useRef, type FormEvent } from 'react';
import axios from 'axios';

import {
  Eye,
  EyeOff,
  Printer,
  FileText,
  CheckCircle2,
  PlusCircle,
  Wrench,
  Users,
  Camera,
  BarChart3,
  UserPlus,
  LayoutDashboard,
  Fuel,
  ClipboardCheck,
  AlertTriangle,
  LogOut,
  Search,
  Check,
  Save,
  Download,
  Send,
  Languages,
} from 'lucide-react';
import './App.css';

const API_URL = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : 'http://localhost:5000/api';

type Lang = 'fr' | 'ar';

interface User {
  id: number;
  matricule: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  station?: { id: number; code: string; name: string; wilaya: string } | null;
}

interface ChecklistItem {
  id: number;
  sectionCode: string;
  sectionTitle: string;
  label: string;
  responseType: string;
  orderIndex: number;
}

const TRANSLATIONS = {
  fr: {
    loginTitle: 'Connexion à MY NAFTAL',
    loginSub: 'Veuillez saisir votre email professionnel et votre mot de passe',
    emailLabel: 'Adresse Email',
    emailPlaceholder: 'ex: admin@naftal.dz',
    passLabel: 'Mot de passe',
    loginBtn: 'Se connecter',
    loggingIn: 'Connexion en cours...',
    portalSub: 'PORTAIL OPÉRATIONNEL',
    navSection: 'Navigation',
    navDashboard: 'Tableau de bord',
    navStations: 'Stations-Service',
    navControlSection: 'Contrôle & Qualité',
    navArchives: 'Documents Archivés',
    navChecklist: 'Checklist Inspection',
    navMaintSection: 'Maintenance & Urgences',
    navFindings: 'Anomalies & Urgences',
    navReportIssue: 'Signaler Problème',
    navAdminSection: 'Administration',
    navUsers: 'Utilisateurs',
    logout: 'Déconnexion',
    matriculeBadge: 'Matricule',
    kpiStations: 'Réseau National (58 Wilayas)',
    kpiDocs: 'Documents Archivés',
    kpiAlerts: 'Alertes / Anomalies',
    kpiResolution: 'Taux de Résolution',
    conformTitle: 'Indicateurs de Conformité des Stations-Service',
    openChecklistBtn: 'Ouvrir la Checklist',
    satisfaisant: 'Satisfaisant',
    aAmeliorer: 'À améliorer',
    critique: 'Critique',
    latestAlerts: 'Derniers Signalements & Alertes Urgentes',
    seeAll: 'Voir tout →',
    searchStationLabel: 'Rechercher & Sélectionner la Station-Service',
    addMissingStationBtn: '+ Ajouter une station manquante',
    checklistPageTitle: 'Checklist Inspection Station-Service',
    checklistPageSub: 'Cochez chaque critère vérifié, décrivez l’état complet de la station puis enregistrez.',
    syntheseHeader: 'SYNTHÈSE GLOBALE & DESCRIPTION COMPLÈTE DE LA STATION',
    globalLevelLabel: 'Niveau global de la station :',
    immediateActionsLabel: 'Actions immédiates nécessaires :',
    yes: 'Oui',
    no: 'Non',
    stationDescLabel:
      "Description complète de l'état de la station (Mobilier, équipements, lubrifiants/huiles, boutiques et observations générales) :",
    stationDescPlaceholder:
      "Décrivez ici l'état détaillé de la station : état du mobilier, disponibilité des lubrifiants / huiles moteur, pompes, sanitaires, boutique...",
    stationField: 'Station :',
    dayDateField: 'Jour & Date :',
    nameRoleField: 'Nom et fonction :',
    signatureField: 'Signature & Cachet :',
    signatureBoxText: 'Espace réservé à la signature manuscrite / cachet',
    downloadPdfBtn: 'Télécharger le document (PDF)',
    saveInSiteBtn: 'Enregistrer et conserver dans le site',
    sendUrgentBtn: 'Envoyer au Responsable (Cas urgent)',
    reportIssueTitle: 'Nouveau Signalement de Problème en Station',
    categoryLabel: 'Catégorie / Département responsable *',
    issueTitleLabel: 'Titre du problème *',
    issueDescLabel: 'Description détaillée *',
    photoLabel: 'Joindre une photographie (Optionnel)',
    priorityLabel: 'Priorité',
    submitIssueBtn: 'Envoyer le signalement',
    roleSpaceWelcome: 'Espace dédié à votre fonction',
  },
  ar: {
    loginTitle: 'تسجيل الدخول إلى MY NAFTAL',
    loginSub: 'يرجى إدخال البريد الإلكتروني المهني وكلمة السر',
    emailLabel: 'البريد الإلكتروني (Email)',
    emailPlaceholder: 'مثال: admin@naftal.dz',
    passLabel: 'كلمة السر',
    loginBtn: 'دخول',
    loggingIn: 'جاري تسجيل الدخول...',
    portalSub: 'البوابة العملياتية',
    navSection: 'القائمة الرئيسية',
    navDashboard: 'لوحة القيادة',
    navStations: 'محطات الخدمات',
    navControlSection: 'المراقبة والجودة',
    navArchives: 'الوثائق المحفوظة',
    navChecklist: 'قائمة التفتيش (Checklist)',
    navMaintSection: 'الصيانة والطوارئ',
    navFindings: 'الأعطال والتدخلات',
    navReportIssue: 'التبليغ عن عطل',
    navAdminSection: 'الإدارة',
    navUsers: 'المستخدمون',
    logout: 'تسجيل الخروج',
    matriculeBadge: 'رقم التسجيل',
    kpiStations: 'الشبكة الوطنية (58 ولاية)',
    kpiDocs: 'الوثائق المحفوظة',
    kpiAlerts: 'التبليغات / الأعطال',
    kpiResolution: 'نسبة المعالجة',
    conformTitle: 'مؤشرات مطابقة محطات الخدمات',
    openChecklistBtn: 'فتح قائمة التفتيش',
    satisfaisant: 'مُرضي (Satisfaisant)',
    aAmeliorer: 'يحتاج تحسين (À améliorer)',
    critique: 'حرج (Critique)',
    latestAlerts: 'آخر التبليغات والحالات الطارئة',
    seeAll: 'عرض الكل ←',
    searchStationLabel: 'البحث واختيار محطة الخدمات',
    addMissingStationBtn: '+ إضافة محطة غير موجودة',
    checklistPageTitle: 'قائمة تفتيش محطة الخدمات (Checklist)',
    checklistPageSub: 'ضع علامة الصح على كل عنصر، اكتب وصف حالة المحطة بالكامل ثم احفظ أو حمّل الوثيقة.',
    syntheseHeader: 'الخلاصة الشاملة ووصف حالة المحطة',
    globalLevelLabel: 'التقييم العام للمحطة :',
    immediateActionsLabel: 'هل تستدعي إجراءات فورية ؟',
    yes: 'نعم (Oui)',
    no: 'لا (Non)',
    stationDescLabel:
      'وصف شامل لحالة المحطة (الأثاث، التجهيزات، الزيوت ومواد التشحيم، المحلات، والملاحظات العامة) :',
    stationDescPlaceholder:
      'اكتب هنا وصفاً تفصيلياً لحالة المحطة: حالة الأثاث والمكاتب، توفر وترتيب الزيوت ومواد التشحيم، المضخات، المرافق الصحية، المحل...',
    stationField: 'اسم المحطة :',
    dayDateField: 'اليوم والتاريخ :',
    nameRoleField: 'الاسم والوظيفة :',
    signatureField: 'التوقيع والختم :',
    signatureBoxText: 'مكان مخصص للتوقيع اليدوي / الختم',
    downloadPdfBtn: 'تحميل الوثيقة (PDF)',
    saveInSiteBtn: 'حفظ وتخزين في الموقع',
    sendUrgentBtn: 'إرسال إلى المسؤول (حالة طارئة)',
    reportIssueTitle: 'التبليغ عن عطل أو خلل في المحطة',
    categoryLabel: 'القسم / التخصص المسؤول *',
    issueTitleLabel: 'عنوان المشكل *',
    issueDescLabel: 'وصف تفصيلي للعطل *',
    photoLabel: 'إرفاق صورة (اختياري)',
    priorityLabel: 'درجة الأولوية',
    submitIssueBtn: 'إرسال التبليغ',
    roleSpaceWelcome: 'الواجهة المخصصة لوظيفتك',
  },
};

const NaftalOfficialLogo = ({ width = 120, height = 56 }: { width?: number; height?: number }) => (
  <svg width={width} height={height} viewBox="0 0 240 115" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="240" height="115" rx="10" fill="#FFE600" />
    <path d="M52 22H76V64C76 74 68 82 54 82H26L34 58H52V22Z" fill="#002B5B" />
    <rect x="36" y="34" width="12" height="12" fill="#002B5B" />
    <path
      d="M84 22H134C152 22 162 32 162 46C162 60 152 70 134 70H84V52H128C135 52 139 49 139 46C139 43 135 40 128 40H84V22Z"
      fill="#002B5B"
    />
    <rect x="166" y="22" width="44" height="7" rx="2" fill="#002B5B" />
    <rect x="170" y="34" width="38" height="7" rx="2" fill="#002B5B" />
    <rect x="170" y="46" width="34" height="7" rx="2" fill="#002B5B" />
    <rect x="166" y="58" width="32" height="7" rx="2" fill="#002B5B" />
    <text
      x="82"
      y="99"
      fill="#002B5B"
      fontFamily="Arial Black, Impact, sans-serif"
      fontWeight="900"
      fontStyle="italic"
      fontSize="28"
      letterSpacing="1"
    >
      NAFTAL
    </text>
  </svg>
);

function StationSearchSelect({
  stations,
  value,
  onChange,
  onQuickAddClick,
  lang = 'fr',
  required = false,
}: {
  stations: any[];
  value: string;
  onChange: (stationId: string) => void;
  onQuickAddClick?: (typedQuery: string) => void;
  lang?: Lang;
  required?: boolean;
}) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedStation = stations.find((s) => String(s.id) === String(value));

  useEffect(() => {
    if (selectedStation) {
      setQuery(`[${selectedStation.wilaya}] ${selectedStation.code} - ${selectedStation.name}`);
    } else if (!value) {
      setQuery('');
    }
  }, [value, selectedStation]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filtered = stations
    .filter((s) => {
      const q = query.toLowerCase().trim();
      if (!q) return true;
      return (
        s.code.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.wilaya.toLowerCase().includes(q) ||
        s.address.toLowerCase().includes(q)
      );
    })
    .slice(0, 60);

  return (
    <div className="station-autocomplete" ref={containerRef}>
      <div className="station-autocomplete-input-wrap">
        <Search size={17} />
        <input
          type="text"
          value={query}
          placeholder={
            lang === 'ar'
              ? 'اكتب اسم البلدية، الولاية أو كود المحطة للبحث...'
              : 'Tapez le nom de la commune, wilaya ou code (ex: Boumerdes, GD-16)...'
          }
          required={required && !value}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            if (value) onChange('');
            setOpen(true);
          }}
        />
        {query && (
          <button
            type="button"
            className="station-autocomplete-clear"
            onClick={() => {
              setQuery('');
              onChange('');
              setOpen(true);
            }}
          >
            ✕
          </button>
        )}
      </div>

      {open && (
        <div className="station-autocomplete-dropdown">
          {filtered.length === 0 ? (
            <div style={{ padding: '1rem', textAlign: 'center' }}>
              <div style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: '0.65rem' }}>
                {lang === 'ar' ? `لا توجد محطة مطابقة لـ "${query}"` : `Aucune station trouvée pour "${query}"`}
              </div>
              {onQuickAddClick && (
                <button
                  type="button"
                  className="btn-gold"
                  style={{ padding: '0.5rem 1rem', fontSize: '0.84rem' }}
                  onClick={() => {
                    setOpen(false);
                    onQuickAddClick(query);
                  }}
                >
                  <PlusCircle size={15} />
                  <span>{lang === 'ar' ? '+ إضافة هذه المحطة الآن' : '+ Ajouter cette station maintenant'}</span>
                </button>
              )}
            </div>
          ) : (
            <>
              {filtered.map((st) => (
                <div
                  key={st.id}
                  className={`station-option-item ${String(st.id) === String(value) ? 'selected' : ''}`}
                  onClick={() => {
                    onChange(String(st.id));
                    setQuery(`[${st.wilaya}] ${st.code} - ${st.name}`);
                    setOpen(false);
                  }}
                >
                  <div className="station-option-top">
                    <span className="station-option-code">{st.code}</span>
                    <span className="station-option-wilaya">{st.wilaya}</span>
                  </div>
                  <div className="station-option-name">{st.name}</div>
                  <div className="station-option-addr">{st.address}</div>
                </div>
              ))}
              {onQuickAddClick && (
                <div style={{ padding: '0.65rem 1rem', background: '#f8fafc', borderTop: '1px solid #e2e8f0', textAlign: 'center' }}>
                  <button
                    type="button"
                    className="btn-outline"
                    style={{ fontSize: '0.8rem', padding: '0.38rem 0.85rem' }}
                    onClick={() => {
                      setOpen(false);
                      onQuickAddClick(query);
                    }}
                  >
                    <PlusCircle size={14} />
                    <span>
                      {lang === 'ar' ? 'لم تجد المحطة؟ أضف محطة جديدة' : 'Station introuvable ? Ajouter une nouvelle station'}
                    </span>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

export function App() {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem('naftal_lang') as Lang) || 'fr');
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    localStorage.setItem('naftal_lang', lang);
  }, [lang]);

  const toggleLanguage = () => setLang((prev) => (prev === 'fr' ? 'ar' : 'fr'));

  const [token, setToken] = useState<string | null>(localStorage.getItem('naftal_token'));
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('naftal_user');
    return saved ? JSON.parse(saved) : null;
  });

  const getDefaultTabForRole = (role?: string) => {
    if (role === 'CHEF_COMMERCIAL') return 'new-inspection';
    if (role === 'CHEF_EQUIPEMENT') return 'findings';
    if (role === 'AGENT_STATION') return 'new-finding';
    return 'dashboard';
  };

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'stations' | 'inspections' | 'new-inspection' | 'findings' | 'new-finding' | 'report-view' | 'users'
  >(() => {
    const saved = localStorage.getItem('naftal_user');
    const parsed = saved ? JSON.parse(saved) : null;
    return getDefaultTabForRole(parsed?.role);
  });

  const [stats, setStats] = useState({
    totalStations: 0,
    totalInspections: 0,
    totalFindings: 0,
    openFindings: 0,
    urgentFindings: 0,
    resolvedFindings: 0,
    inspectionLevels: { SATISFAISANT: 0, A_AMELIORER: 0, CRITIQUE: 0 },
  });

  const [stations, setStations] = useState<any[]>([]);
  const [selectedWilayaFilter, setSelectedWilayaFilter] = useState('');
  const [stationSearchQuery, setStationSearchQuery] = useState('');
  const [stationPage, setStationPage] = useState(1);
  const stationsPerPage = 20;

  const [inspections, setInspections] = useState<any[]>([]);
  const [findings, setFindings] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [selectedReport, setSelectedReport] = useState<any | null>(null);

  const [showAddStation, setShowAddStation] = useState(false);
  const [showQuickStationModal, setShowQuickStationModal] = useState(false);
  const [newStCode, setNewStCode] = useState('');
  const [newStName, setNewStName] = useState('');
  const [newStWilaya, setNewStWilaya] = useState('');
  const [newStAddress, setNewStAddress] = useState('');
  const [newStPhone, setNewStPhone] = useState('');

  const [showAddUser, setShowAddUser] = useState(false);
  const [uMatricule, setUMatricule] = useState('');
  const [uFirstName, setUFirstName] = useState('');
  const [uLastName, setULastName] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uPassword, setUPassword] = useState('Naftal@2026');
  const [uRoleName, setURoleName] = useState('AGENT_STATION');
  const [uStationId, setUStationId] = useState('');

  const [inspStationId, setInspStationId] = useState('');
  const [inspDate, setInspDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [inspectorNomFonction, setInspectorNomFonction] = useState('');
  const [globalLevel, setGlobalLevel] = useState('SATISFAISANT');
  const [immediateActionsReq, setImmediateActionsReq] = useState(false);
  const [stationStateSummary, setStationStateSummary] = useState('');
  const [sectionObs] = useState<Record<string, string>>({});
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});
  const [itemAnswers, setItemAnswers] = useState<
    Record<number, { statusValue: string; detailedDesc: string; isAnomaly: boolean }>
  >({});
  const [submittingInsp, setSubmittingInsp] = useState(false);

  const [stationId, setStationId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('MOYENNE');
  const [findingPhoto, setFindingPhoto] = useState<File | null>(null);
  const [uploadingFinding, setUploadingFinding] = useState(false);

  const [activeInterventionFindingId, setActiveInterventionFindingId] = useState<number | null>(null);
  const [techReport, setTechReport] = useState('');
  const [isResolved, setIsResolved] = useState(true);
  const [techPhoto, setTechPhoto] = useState<File | null>(null);

  useEffect(() => {
    if (user) {
      if (!inspectorNomFonction) {
        setInspectorNomFonction(`${user.firstName.charAt(0)}. ${user.lastName.toUpperCase()} - ${user.role}`);
      }
      if (user.station?.id && !stationId) {
        setStationId(String(user.station.id));
      }
    }
  }, [user]);

  const getDayName = (dateStr: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (lang === 'ar') {
      const daysAr = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
      return daysAr[d.getDay()] || '';
    }
    const daysFr = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    return daysFr[d.getDay()] || '';
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/auth/login`, { identifier, password });
      const loggedUser: User = res.data.user;
      setToken(res.data.token);
      setUser(loggedUser);
      localStorage.setItem('naftal_token', res.data.token);
      localStorage.setItem('naftal_user', JSON.stringify(loggedUser));

      setActiveTab(getDefaultTabForRole(loggedUser.role));
      if (loggedUser.station?.id) {
        setStationId(String(loggedUser.station.id));
      }
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
          (lang === 'ar' ? 'خطأ في البريد الإلكتروني أو كلمة السر' : 'Email ou mot de passe incorrect')
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('naftal_token');
    localStorage.removeItem('naftal_user');
  };

  const uploadImageFile = async (file: File): Promise<string | null> => {
    if (!token) return null;
    const formData = new FormData();
    formData.append('photo', file);
    const res = await axios.post(`${API_URL}/upload`, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data.url;
  };

  const getDefaultStatusForType = (type: string) => {
    if (type === 'DISPONIBLE_NON_DISPONIBLE') return 'DISPONIBLE';
    if (type === 'REALISEE_NON_REALISEE') return 'REALISEE';
    if (type === 'ACTUALISEE_NON_ACTUALISEE') return 'ACTUALISEE';
    return 'CONFORME';
  };

  const fetchDashboardData = async () => {
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };
    try {
      const [statsRes, stationsRes, inspRes, findRes, deptRes, checkRes] = await Promise.all([
        axios.get(`${API_URL}/dashboard/stats`, { headers }),
        axios.get(`${API_URL}/stations`, { headers }),
        axios.get(`${API_URL}/inspections`, { headers }),
        axios.get(`${API_URL}/findings`, { headers }),
        axios.get(`${API_URL}/departments`, { headers }),
        axios.get(`${API_URL}/checklist-items`, { headers }),
      ]);
      setStats(statsRes.data);
      setStations(stationsRes.data);
      setInspections(inspRes.data);
      setFindings(findRes.data);
      setDepartments(deptRes.data);
      setChecklistItems(checkRes.data);

      if (user?.role === 'ADMINISTRATEUR') {
        const usersRes = await axios.get(`${API_URL}/users`, { headers });
        setUsersList(usersRes.data);
      }

      const initialAnswers: Record<number, { statusValue: string; detailedDesc: string; isAnomaly: boolean }> = {};
      checkRes.data.forEach((item: ChecklistItem) => {
        initialAnswers[item.id] = {
          statusValue: getDefaultStatusForType(item.responseType),
          detailedDesc: '',
          isAnomaly: false,
        };
      });
      setItemAnswers(initialAnswers);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (token) {
      fetchDashboardData();
    }
  }, [token]);

  const handleAddStation = async (e: FormEvent, selectAfterCreate = false) => {
    e.preventDefault();
    if (!token) return;
    try {
      const res = await axios.post(
        `${API_URL}/stations`,
        { code: newStCode, name: newStName, wilaya: newStWilaya, address: newStAddress, phone: newStPhone },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNewStCode('');
      setNewStName('');
      setNewStWilaya('');
      setNewStAddress('');
      setNewStPhone('');
      setShowAddStation(false);
      setShowQuickStationModal(false);
      await fetchDashboardData();

      if (selectAfterCreate && res.data?.id) {
        setInspStationId(String(res.data.id));
      }
      alert(lang === 'ar' ? '✅ تم إضافة المحطة واختيارها بنجاح!' : '✅ Station ajoutée et sélectionnée avec succès !');
    } catch (err: any) {
      alert(err.response?.data?.error || "Erreur lors de l'ajout de la station");
    }
  };

  const handleCreateUser = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      await axios.post(
        `${API_URL}/users`,
        {
          matricule: uMatricule,
          firstName: uFirstName,
          lastName: uLastName,
          email: uEmail,
          password: uPassword,
          roleName: uRoleName,
          stationId: uStationId || null,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setUMatricule('');
      setUFirstName('');
      setULastName('');
      setUEmail('');
      setShowAddUser(false);
      fetchDashboardData();
      alert(lang === 'ar' ? '✅ تم إنشاء الحساب بنجاح!' : '✅ Compte utilisateur créé avec succès !');
    } catch (err: any) {
      alert(err.response?.data?.error || "Erreur lors de la création de l'utilisateur");
    }
  };

  const handleToggleUserStatus = async (userId: number) => {
    if (!token) return;
    try {
      await axios.patch(`${API_URL}/users/${userId}/toggle`, {}, { headers: { Authorization: `Bearer ${token}` } });
      fetchDashboardData();
    } catch (err) {
      alert('Erreur lors de la modification du compte');
    }
  };

  const saveInspectionToSite = async (openPdfAfter: boolean) => {
    if (!token) return;
    if (!inspStationId) {
      alert(lang === 'ar' ? '⚠️ يرجى اختيار أو إضافة المحطة أولاً.' : '⚠️ Veuillez sélectionner ou ajouter la station.');
      return;
    }
    setSubmittingInsp(true);
    try {
      const formattedResults = checklistItems.map((item) => ({
        checklistItemId: item.id,
        statusValue: itemAnswers[item.id]?.statusValue || getDefaultStatusForType(item.responseType),
        detailedDesc: itemAnswers[item.id]?.detailedDesc || (checkedItems[item.id] ? 'Vérifié ✓' : 'RAS'),
        isAnomaly: itemAnswers[item.id]?.isAnomaly || false,
      }));

      const res = await axios.post(
        `${API_URL}/inspections`,
        {
          stationId: inspStationId,
          inspectionDate: inspDate,
          status: 'SOUMIS',
          globalLevel,
          immediateActionsReq,
          immediateActionsDesc: stationStateSummary,
          sectionObservations: sectionObs,
          results: formattedResults,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const inspListRes = await axios.get(`${API_URL}/inspections`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setInspections(inspListRes.data);

      const createdFullReport = {
        ...(inspListRes.data.find((i: any) => i.id === res.data.id) || res.data),
        customNomFonction: inspectorNomFonction,
        customDate: inspDate,
      };

      await fetchDashboardData();

      if (openPdfAfter) {
        setSelectedReport(createdFullReport);
        setActiveTab('report-view');
        setTimeout(() => window.print(), 400);
      } else {
        alert(lang === 'ar' ? '✅ تم حفظ الوثيقة وتخزينها في الموقع بنجاح!' : '✅ Rapport enregistré et conservé dans le site !');
        setActiveTab('inspections');
      }
    } catch (err) {
      alert("Erreur lors de l'enregistrement du document");
    } finally {
      setSubmittingInsp(false);
    }
  };

  const handleSendEmergencyToManager = async () => {
    if (!token) return;
    if (!inspStationId) {
      alert(lang === 'ar' ? '⚠️ يرجى اختيار المحطة المعنية أولاً.' : '⚠️ Veuillez sélectionner la station concernée.');
      return;
    }
    const emergencyMsg =
      stationStateSummary.trim() ||
      prompt(
        lang === 'ar'
          ? 'اكتب باختصار الحالة الطارئة لإرسالها إلى المسؤول :'
          : 'Décrivez brièvement la situation urgente à signaler au responsable :'
      );
    if (!emergencyMsg) return;

    try {
      const defaultDept = departments[0]?.id || 1;
      await axios.post(
        `${API_URL}/findings`,
        {
          stationId: inspStationId,
          departmentId: defaultDept,
          title: `🚨 URGENCE TERRAIN - ${selectedInspStationObj?.code || ''}`,
          description: emergencyMsg,
          priority: 'URGENTE',
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchDashboardData();
      alert(lang === 'ar' ? '🚨 تم إرسال التنبيه الطارئ إلى المسؤول بنجاح!' : '🚨 Alerte urgente envoyée au Responsable !');
    } catch (err) {
      alert("Erreur lors de l'envoi de l'alerte");
    }
  };

  const handleCreateFinding = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setUploadingFinding(true);
    try {
      let photoUrl: string | null = null;
      if (findingPhoto) {
        photoUrl = await uploadImageFile(findingPhoto);
      }

      await axios.post(
        `${API_URL}/findings`,
        { stationId, departmentId, title, description, priority, photoUrl },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTitle('');
      setDescription('');
      setFindingPhoto(null);
      setActiveTab('findings');
      fetchDashboardData();
    } catch (err) {
      alert('Erreur lors de l’envoi du signalement');
    } finally {
      setUploadingFinding(false);
    }
  };

  const handleUpdateFindingStatus = async (findingId: number, newStatus: string) => {
    if (!token) return;
    try {
      const rejectionReason = newStatus === 'REJETE' ? prompt('Motif du rejet :') || 'Non justifié' : undefined;
      await axios.patch(
        `${API_URL}/findings/${findingId}/status`,
        { status: newStatus, rejectionReason },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchDashboardData();
    } catch (err) {
      alert('Erreur lors de la mise à jour du statut');
    }
  };

  const handleCreateIntervention = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !activeInterventionFindingId) return;
    try {
      let photoUrl: string | null = null;
      if (techPhoto) {
        photoUrl = await uploadImageFile(techPhoto);
      }

      await axios.post(
        `${API_URL}/findings/${activeInterventionFindingId}/interventions`,
        { technicalReport: techReport, isResolved, photoUrl },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setActiveInterventionFindingId(null);
      setTechReport('');
      setTechPhoto(null);
      setIsResolved(true);
      fetchDashboardData();
      alert(lang === 'ar' ? '✅ تم تسجيل التدخل التقني بنجاح!' : '✅ Intervention technique enregistrée !');
    } catch (err) {
      alert("Erreur lors de l'enregistrement de l'intervention");
    }
  };

  const getOptionsForType = (type: string) => {
    switch (type) {
      case 'DISPONIBLE_NON_DISPONIBLE':
        return [
          { value: 'DISPONIBLE', label: lang === 'ar' ? 'متوفر' : 'Disponible', style: 'selected-ok' },
          { value: 'NON_DISPONIBLE', label: lang === 'ar' ? 'غير متوفر' : 'Non disponible', style: 'selected-danger' },
        ];
      case 'REALISEE_NON_REALISEE':
        return [
          { value: 'REALISEE', label: lang === 'ar' ? 'منجزة' : 'Réalisée', style: 'selected-ok' },
          { value: 'NON_REALISEE', label: lang === 'ar' ? 'غير منجزة' : 'Non réalisée', style: 'selected-danger' },
        ];
      case 'ACTUALISEE_NON_ACTUALISEE':
        return [
          { value: 'ACTUALISEE', label: lang === 'ar' ? 'مُحيّنة' : 'Actualisée', style: 'selected-ok' },
          { value: 'NON_ACTUALISEE', label: lang === 'ar' ? 'غير محيّنة' : 'Non actualisée', style: 'selected-danger' },
        ];
      default:
        return [
          { value: 'CONFORME', label: lang === 'ar' ? 'مطابق (Conforme)' : 'Conforme', style: 'selected-ok' },
          { value: 'A_AMELIORER', label: lang === 'ar' ? 'يحتاج تحسين' : 'À améliorer', style: 'selected-warn' },
          { value: 'URGENCE', label: lang === 'ar' ? 'طارئ (Urgence)' : 'Urgence', style: 'selected-danger' },
        ];
    }
  };

  const groupedSections = checklistItems.reduce((acc, item) => {
    const key = `${item.sectionCode} - ${item.sectionTitle}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {} as Record<string, ChecklistItem[]>);

  const uniqueWilayas = Array.from(new Set(stations.map((s) => s.wilaya))).sort();

  const filteredStationsList = stations.filter((s) => {
    const matchesWilaya = selectedWilayaFilter ? s.wilaya === selectedWilayaFilter : true;
    const q = stationSearchQuery.toLowerCase().trim();
    const matchesQuery =
      !q ||
      s.code.toLowerCase().includes(q) ||
      s.name.toLowerCase().includes(q) ||
      s.wilaya.toLowerCase().includes(q) ||
      s.address.toLowerCase().includes(q);
    return matchesWilaya && matchesQuery;
  });

  const totalStationPages = Math.max(1, Math.ceil(filteredStationsList.length / stationsPerPage));
  const paginatedStations = filteredStationsList.slice(
    (stationPage - 1) * stationsPerPage,
    stationPage * stationsPerPage
  );

  const selectedInspStationObj = stations.find((s) => String(s.id) === String(inspStationId));

  if (!token || !user) {
    return (
      <div className="login-centered-page">
        <div className="login-lang-top">
          <button type="button" className="lang-switch-btn" onClick={toggleLanguage}>
            <Languages size={17} />
            <span>{lang === 'fr' ? 'العربية' : 'Français'}</span>
          </button>
        </div>

        <div className="login-card-clean">
          <div className="login-logo-center">
            <NaftalOfficialLogo width={140} height={66} />
            <h1>{t.loginTitle}</h1>
            <p>{t.loginSub}</p>
          </div>

          {error && <div className="error-alert">{error}</div>}

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label>{t.emailLabel}</label>
              <input
                type="email"
                placeholder={t.emailPlaceholder}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>{t.passLabel}</label>
              <div className="password-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="toggle-password-btn"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} disabled={loading}>
              {loading ? t.loggingIn : t.loginBtn}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const canInspect = user.role === 'ADMINISTRATEUR' || user.role === 'CHEF_COMMERCIAL';
  const isAdmin = user.role === 'ADMINISTRATEUR';
  const isEquipement = user.role === 'CHEF_EQUIPEMENT' || user.role === 'ADMINISTRATEUR';
  const resolutionRate =
    stats.totalFindings > 0 ? Math.round((stats.resolvedFindings / stats.totalFindings) * 100) : 100;

  return (
    <div className="app-layout">
      <aside
        className="sidebar no-print"
        style={{
          position: 'fixed',
          top: 0,
          bottom: 0,
          height: '100vh',
          maxHeight: '100vh',
          overflowY: 'scroll',
        }}
      >
        <div>
          <div className="sidebar-brand">
            <NaftalOfficialLogo width={84} height={42} />
            <div className="sidebar-brand-text">
              <h1>
                MY <span>NAFTAL</span>
              </h1>
              <small>{t.portalSub}</small>
            </div>
          </div>

          <nav className="sidebar-nav">
            {isAdmin && (
              <>
                <div className="nav-section-label">{t.navSection}</div>
                <button
                  className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
                  onClick={() => setActiveTab('dashboard')}
                >
                  <div className="nav-item-left">
                    <LayoutDashboard size={18} />
                    <span>{t.navDashboard}</span>
                  </div>
                </button>

                <button
                  className={`nav-item ${activeTab === 'stations' ? 'active' : ''}`}
                  onClick={() => setActiveTab('stations')}
                >
                  <div className="nav-item-left">
                    <Fuel size={18} />
                    <span>{t.navStations}</span>
                  </div>
                  <span className="nav-count">{stations.length}</span>
                </button>

                <div className="nav-section-label">{t.navControlSection}</div>
                <button
                  className={`nav-item ${activeTab === 'inspections' || activeTab === 'report-view' ? 'active' : ''}`}
                  onClick={() => setActiveTab('inspections')}
                >
                  <div className="nav-item-left">
                    <FileText size={18} />
                    <span>{t.navArchives}</span>
                  </div>
                  <span className="nav-count">{inspections.length}</span>
                </button>

                <button
                  className={`nav-item ${activeTab === 'new-inspection' ? 'active' : ''}`}
                  onClick={() => setActiveTab('new-inspection')}
                >
                  <div className="nav-item-left">
                    <ClipboardCheck size={18} />
                    <span>{t.navChecklist}</span>
                  </div>
                </button>

                <div className="nav-section-label">{t.navMaintSection}</div>
                <button
                  className={`nav-item ${activeTab === 'findings' ? 'active' : ''}`}
                  onClick={() => setActiveTab('findings')}
                >
                  <div className="nav-item-left">
                    <Wrench size={18} />
                    <span>{t.navFindings}</span>
                  </div>
                  <span className="nav-count">{findings.length}</span>
                </button>

                <button
                  className={`nav-item ${activeTab === 'new-finding' ? 'active' : ''}`}
                  onClick={() => setActiveTab('new-finding')}
                >
                  <div className="nav-item-left">
                    <AlertTriangle size={18} />
                    <span>{t.navReportIssue}</span>
                  </div>
                </button>

                <div className="nav-section-label">{t.navAdminSection}</div>
                <button
                  className={`nav-item ${activeTab === 'users' ? 'active' : ''}`}
                  onClick={() => setActiveTab('users')}
                >
                  <div className="nav-item-left">
                    <Users size={18} />
                    <span>{t.navUsers}</span>
                  </div>
                  <span className="nav-count">{usersList.length}</span>
                </button>
              </>
            )}

            {user.role === 'CHEF_COMMERCIAL' && (
              <>
                <div className="nav-section-label">{t.navControlSection}</div>
                <button
                  className={`nav-item ${activeTab === 'new-inspection' ? 'active' : ''}`}
                  onClick={() => setActiveTab('new-inspection')}
                >
                  <div className="nav-item-left">
                    <ClipboardCheck size={18} />
                    <span>{t.navChecklist}</span>
                  </div>
                </button>

                <button
                  className={`nav-item ${activeTab === 'inspections' || activeTab === 'report-view' ? 'active' : ''}`}
                  onClick={() => setActiveTab('inspections')}
                >
                  <div className="nav-item-left">
                    <FileText size={18} />
                    <span>{t.navArchives}</span>
                  </div>
                  <span className="nav-count">{inspections.length}</span>
                </button>

                <button
                  className={`nav-item ${activeTab === 'stations' ? 'active' : ''}`}
                  onClick={() => setActiveTab('stations')}
                >
                  <div className="nav-item-left">
                    <Fuel size={18} />
                    <span>{t.navStations}</span>
                  </div>
                  <span className="nav-count">{stations.length}</span>
                </button>
              </>
            )}

            {user.role === 'CHEF_EQUIPEMENT' && (
              <>
                <div className="nav-section-label">{t.navMaintSection}</div>
                <button
                  className={`nav-item ${activeTab === 'findings' ? 'active' : ''}`}
                  onClick={() => setActiveTab('findings')}
                >
                  <div className="nav-item-left">
                    <Wrench size={18} />
                    <span>{t.navFindings}</span>
                  </div>
                  <span className="nav-count">{findings.length}</span>
                </button>

                <button
                  className={`nav-item ${activeTab === 'stations' ? 'active' : ''}`}
                  onClick={() => setActiveTab('stations')}
                >
                  <div className="nav-item-left">
                    <Fuel size={18} />
                    <span>{t.navStations}</span>
                  </div>
                  <span className="nav-count">{stations.length}</span>
                </button>
              </>
            )}

            {user.role === 'AGENT_STATION' && (
              <>
                <div className="nav-section-label">{t.navMaintSection}</div>
                <button
                  className={`nav-item ${activeTab === 'new-finding' ? 'active' : ''}`}
                  onClick={() => setActiveTab('new-finding')}
                >
                  <div className="nav-item-left">
                    <AlertTriangle size={18} />
                    <span>{t.navReportIssue}</span>
                  </div>
                </button>

                <button
                  className={`nav-item ${activeTab === 'findings' ? 'active' : ''}`}
                  onClick={() => setActiveTab('findings')}
                >
                  <div className="nav-item-left">
                    <Wrench size={18} />
                    <span>{lang === 'ar' ? 'متابعة تبليغاتي' : 'Mes Signalements'}</span>
                  </div>
                  <span className="nav-count">{findings.length}</span>
                </button>
              </>
            )}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="user-card-mini">
            <div className="user-avatar">
              {user.firstName[0]}
              {user.lastName[0]}
            </div>
            <div className="user-meta">
              <strong>
                {user.firstName} {user.lastName}
              </strong>
              <span>{user.role}</span>
            </div>
          </div>
          <button className="btn-sidebar-logout" onClick={handleLogout}>
            <LogOut size={16} />
            <span>{t.logout}</span>
          </button>
        </div>
      </aside>

      <div className="main-wrapper">
        <header className="topbar no-print">
          <div className="topbar-title">
            <h2>
              {t.roleSpaceWelcome} : <span style={{ color: '#b45309' }}>{user.role}</span>
            </h2>
            <p>
              {user.firstName} {user.lastName} ({user.email})
            </p>
          </div>
          <div className="topbar-actions">
            <button type="button" className="lang-switch-btn dark" onClick={toggleLanguage}>
              <Languages size={16} />
              <span>{lang === 'fr' ? 'العربية' : 'Français'}</span>
            </button>
            <div className="topbar-badge">
              {t.matriculeBadge} : {user.matricule}
            </div>
          </div>
        </header>

        <main className="content-area">
          {user.role !== 'AGENT_STATION' && (
            <div className="kpi-grid no-print">
              <div
                className="kpi-card"
                onClick={() => setActiveTab('stations')}
                style={{ cursor: 'pointer' }}
              >
                <div className="kpi-info">
                  <span>{t.kpiStations}</span>
                  <h3>{stats.totalStations}</h3>
                </div>
                <div className="kpi-icon-box blue">
                  <Fuel size={24} />
                </div>
              </div>

              <div
                className="kpi-card"
                onClick={() => setActiveTab('inspections')}
                style={{ cursor: 'pointer' }}
              >
                <div className="kpi-info">
                  <span>{t.kpiDocs}</span>
                  <h3>{stats.totalInspections}</h3>
                </div>
                <div className="kpi-icon-box gold">
                  <ClipboardCheck size={24} />
                </div>
              </div>

              <div
                className="kpi-card"
                onClick={() => setActiveTab('findings')}
                style={{ cursor: 'pointer' }}
              >
                <div className="kpi-info">
                  <span>{t.kpiAlerts}</span>
                  <h3>
                    {stats.openFindings}{' '}
                    <small style={{ fontSize: '0.85rem', color: '#dc2626' }}>({stats.urgentFindings})</small>
                  </h3>
                </div>
                <div className="kpi-icon-box red">
                  <AlertTriangle size={24} />
                </div>
              </div>

              <div
                className="kpi-card"
                onClick={() => setActiveTab('findings')}
                style={{ cursor: 'pointer' }}
              >
                <div className="kpi-info">
                  <span>{t.kpiResolution}</span>
                  <h3>{resolutionRate}%</h3>
                </div>
                <div className="kpi-icon-box green">
                  <CheckCircle2 size={24} />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'dashboard' && isAdmin && (
            <>
              <div className="panel" style={{ marginBottom: '1.5rem' }}>
                <div className="panel-header">
                  <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <BarChart3 size={20} />
                    <span>{t.conformTitle}</span>
                  </h3>
                  <button className="btn-gold" onClick={() => setActiveTab('new-inspection')}>
                    <PlusCircle size={16} />
                    <span>{t.openChecklistBtn}</span>
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '0.88rem', color: '#15803d' }}>
                      <span>{t.satisfaisant}</span>
                      <span>{stats.inspectionLevels?.SATISFAISANT || 0}</span>
                    </div>
                    <div style={{ height: '10px', background: '#e2e8f0', borderRadius: '999px', marginTop: '6px' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${stats.totalInspections ? ((stats.inspectionLevels?.SATISFAISANT || 0) / stats.totalInspections) * 100 : 0}%`,
                          background: '#16a34a',
                          borderRadius: '999px',
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '0.88rem', color: '#b45309' }}>
                      <span>{t.aAmeliorer}</span>
                      <span>{stats.inspectionLevels?.A_AMELIORER || 0}</span>
                    </div>
                    <div style={{ height: '10px', background: '#e2e8f0', borderRadius: '999px', marginTop: '6px' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${stats.totalInspections ? ((stats.inspectionLevels?.A_AMELIORER || 0) / stats.totalInspections) * 100 : 0}%`,
                          background: '#f59e0b',
                          borderRadius: '999px',
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '0.88rem', color: '#b91c1c' }}>
                      <span>{t.critique}</span>
                      <span>{stats.inspectionLevels?.CRITIQUE || 0}</span>
                    </div>
                    <div style={{ height: '10px', background: '#e2e8f0', borderRadius: '999px', marginTop: '6px' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${stats.totalInspections ? ((stats.inspectionLevels?.CRITIQUE || 0) / stats.totalInspections) * 100 : 0}%`,
                          background: '#dc2626',
                          borderRadius: '999px',
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="panel">
                <div className="panel-header">
                  <h3>{t.latestAlerts}</h3>
                  <button className="btn-outline" onClick={() => setActiveTab('findings')}>
                    {t.seeAll}
                  </button>
                </div>
                <div className="table-responsive">
                  <table>
                    <thead>
                      <tr>
                        <th>Réf</th>
                        <th>{lang === 'ar' ? 'المشكل' : 'Problème'}</th>
                        <th>{lang === 'ar' ? 'المحطة' : 'Station'}</th>
                        <th>{lang === 'ar' ? 'الأولوية' : 'Priorité'}</th>
                        <th>{lang === 'ar' ? 'الحالة' : 'Statut'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {findings.slice(0, 5).map((f) => (
                        <tr key={f.id}>
                          <td><strong>{f.reference}</strong></td>
                          <td>{f.title}</td>
                          <td>[{f.station?.wilaya}] {f.station?.name}</td>
                          <td>
                            <span className={`badge ${f.priority === 'URGENTE' ? 'danger' : f.priority === 'HAUTE' ? 'warn' : ''}`}>
                              {f.priority}
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${f.status === 'RESOLU' || f.status === 'CLOTURE' ? 'ok' : f.status === 'REJETE' ? 'danger' : 'warn'}`}>
                              {f.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === 'stations' && (
            <div className="panel">
              <div className="panel-header">
                <h3>
                  {t.navStations} ({filteredStationsList.length})
                </h3>
                <div className="toolbar-controls">
                  <div className="search-input-box">
                    <Search size={16} />
                    <input
                      type="text"
                      placeholder={lang === 'ar' ? 'بحث بالبلدية، الولاية أو الكود...' : 'Tapez commune, wilaya, code...'}
                      value={stationSearchQuery}
                      onChange={(e) => {
                        setStationSearchQuery(e.target.value);
                        setStationPage(1);
                      }}
                    />
                  </div>
                  <select
                    value={selectedWilayaFilter}
                    onChange={(e) => {
                      setSelectedWilayaFilter(e.target.value);
                      setStationPage(1);
                    }}
                    style={{ padding: '0.52rem 0.85rem', borderRadius: '8px', border: '1.5px solid #cbd5e1' }}
                  >
                    <option value="">{lang === 'ar' ? 'جميع الولايات (58)' : 'Toutes les 58 wilayas'}</option>
                    {uniqueWilayas.map((w) => (
                      <option key={w} value={w}>{w}</option>
                    ))}
                  </select>
                  <button className="btn-gold" onClick={() => setShowAddStation(!showAddStation)}>
                    <PlusCircle size={16} />
                    <span>{lang === 'ar' ? 'إضافة محطة' : 'Ajouter une station'}</span>
                  </button>
                </div>
              </div>

              {showAddStation && (
                <form onSubmit={(e) => handleAddStation(e, false)} style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '10px', border: '1px solid #cbd5e1', marginBottom: '1.5rem' }}>
                  <h4 style={{ color: 'var(--naftal-blue)', marginBottom: '1rem' }}>
                    {lang === 'ar' ? 'تسجيل محطة خدمات جديدة' : 'Enregistrer une nouvelle station NAFTAL'}
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                    <div className="form-group">
                      <label>Code Station *</label>
                      <input type="text" placeholder="ex: GD-1699" value={newStCode} onChange={(e) => setNewStCode(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label>{lang === 'ar' ? 'اسم المحطة *' : 'Nom de la Station *'}</label>
                      <input type="text" placeholder="ex: Station Service Kouba" value={newStName} onChange={(e) => setNewStName(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label>{lang === 'ar' ? 'الولاية *' : 'Wilaya *'}</label>
                      <input type="text" placeholder="ex: 16 - Alger" value={newStWilaya} onChange={(e) => setNewStWilaya(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label>{lang === 'ar' ? 'العنوان *' : 'Adresse *'}</label>
                      <input type="text" value={newStAddress} onChange={(e) => setNewStAddress(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label>{lang === 'ar' ? 'الهاتف' : 'Téléphone'}</label>
                      <input type="text" value={newStPhone} onChange={(e) => setNewStPhone(e.target.value)} />
                    </div>
                  </div>
                  <button type="submit" className="btn-primary">{lang === 'ar' ? 'حفظ المحطة' : 'Enregistrer la station'}</button>
                </form>
              )}

              <div className="table-responsive">
                <table>
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Type</th>
                      <th>Wilaya</th>
                      <th>{lang === 'ar' ? 'اسم المحطة' : 'Nom de la Station'}</th>
                      <th>{lang === 'ar' ? 'العنوان' : 'Adresse'}</th>
                      <th>{lang === 'ar' ? 'الهاتف' : 'Téléphone'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedStations.map((st) => (
                      <tr key={st.id}>
                        <td><strong>{st.code}</strong></td>
                        <td>
                          <span className={`badge ${st.code.startsWith('GD') ? 'gd' : ''}`}>
                            {st.code.startsWith('GD') ? 'Gestion Directe' : 'Gestion Libre'}
                          </span>
                        </td>
                        <td><span className="badge">{st.wilaya}</span></td>
                        <td><strong>{st.name}</strong></td>
                        <td>{st.address}</td>
                        <td>{st.phone || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="pagination-bar">
                <span>
                  {(stationPage - 1) * stationsPerPage + 1} - {Math.min(stationPage * stationsPerPage, filteredStationsList.length)} / {filteredStationsList.length}
                </span>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn-outline" disabled={stationPage === 1} onClick={() => setStationPage((p) => Math.max(1, p - 1))}>
                    {lang === 'ar' ? 'السابق' : '← Précédent'}
                  </button>
                  <button className="btn-outline" disabled={stationPage >= totalStationPages} onClick={() => setStationPage((p) => Math.min(totalStationPages, p + 1))}>
                    {lang === 'ar' ? 'التالي' : 'Suivant →'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'inspections' && (
            <div className="panel">
              <div className="panel-header">
                <h3>{t.navArchives}</h3>
                {canInspect && (
                  <button className="btn-gold" onClick={() => setActiveTab('new-inspection')}>
                    <PlusCircle size={16} />
                    <span>{t.openChecklistBtn}</span>
                  </button>
                )}
              </div>
              <div className="table-responsive">
                <table>
                  <thead>
                    <tr>
                      <th>Réf</th>
                      <th>Date</th>
                      <th>Station</th>
                      <th>Inspecteur</th>
                      <th>Niveau</th>
                      <th>PDF</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inspections.map((insp) => (
                      <tr key={insp.id}>
                        <td><strong>{insp.reference}</strong></td>
                        <td>{new Date(insp.inspectionDate).toLocaleDateString('fr-FR')}</td>
                        <td>{insp.station?.code} - {insp.station?.name} ({insp.station?.wilaya})</td>
                        <td>{insp.inspector?.firstName} {insp.inspector?.lastName}</td>
                        <td>
                          <span className={`badge ${insp.globalLevel === 'SATISFAISANT' ? 'ok' : insp.globalLevel === 'CRITIQUE' ? 'danger' : 'warn'}`}>
                            {insp.globalLevel || 'EN COURS'}
                          </span>
                        </td>
                        <td>
                          <button
                            className="btn-gold"
                            style={{ padding: '0.45rem 0.85rem', fontSize: '0.82rem' }}
                            onClick={() => {
                              setSelectedReport(insp);
                              setActiveTab('report-view');
                            }}
                          >
                            <Download size={14} />
                            <span>PDF</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'new-inspection' && canInspect && (
            <div className="panel">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <NaftalOfficialLogo width={105} height={50} />
                  <div>
                    <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#1c1917' }}>{t.checklistPageTitle}</h2>
                    <p style={{ fontSize: '0.86rem', color: '#57534e' }}>{t.checklistPageSub}</p>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <div className="form-group" style={{ flex: 1, minWidth: '300px', marginBottom: 0 }}>
                  <label>
                    {t.searchStationLabel} ({stations.length}) *
                  </label>
                  <StationSearchSelect
                    stations={stations}
                    value={inspStationId}
                    onChange={setInspStationId}
                    lang={lang}
                    onQuickAddClick={(typed) => {
                      setNewStName(typed);
                      setShowQuickStationModal(true);
                    }}
                    required
                  />
                </div>
                <button
                  type="button"
                  className="btn-outline"
                  style={{ height: '44px' }}
                  onClick={() => setShowQuickStationModal(!showQuickStationModal)}
                >
                  <PlusCircle size={16} />
                  <span>{t.addMissingStationBtn}</span>
                </button>
              </div>

              {showQuickStationModal && (
                <form
                  onSubmit={(e) => handleAddStation(e, true)}
                  style={{
                    background: '#eff6ff',
                    padding: '1.25rem',
                    borderRadius: '10px',
                    border: '1.5px solid var(--naftal-blue)',
                    marginBottom: '1.5rem',
                  }}
                >
                  <h4 style={{ color: 'var(--naftal-blue)', marginBottom: '0.85rem' }}>
                    {lang === 'ar' ? 'إضافة محطة جديدة واختيارها مباشرة' : 'Ajouter une nouvelle station et la sélectionner'}
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.85rem' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>Code Station *</label>
                      <input type="text" placeholder="ex: GD-3599" value={newStCode} onChange={(e) => setNewStCode(e.target.value)} required />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>{lang === 'ar' ? 'اسم المحطة *' : 'Nom de la Station *'}</label>
                      <input type="text" value={newStName} onChange={(e) => setNewStName(e.target.value)} required />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>{lang === 'ar' ? 'الولاية *' : 'Wilaya *'}</label>
                      <input type="text" placeholder="ex: 35 - Boumerdès" value={newStWilaya} onChange={(e) => setNewStWilaya(e.target.value)} required />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>{lang === 'ar' ? 'العنوان *' : 'Adresse *'}</label>
                      <input type="text" value={newStAddress} onChange={(e) => setNewStAddress(e.target.value)} required />
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                    <button type="submit" className="btn-primary">{lang === 'ar' ? 'حفظ واختيار' : 'Enregistrer & Sélectionner'}</button>
                    <button type="button" className="btn-outline" onClick={() => setShowQuickStationModal(false)}>
                      {lang === 'ar' ? 'إلغاء' : 'Annuler'}
                    </button>
                  </div>
                </form>
              )}

              <div className="clean-checklist-paper">
                {Object.entries(groupedSections).map(([sectionTitle, items]) => (
                  <div className="clean-section" key={sectionTitle}>
                    <div className="clean-section-title">{sectionTitle}</div>

                    {items.map((item) => {
                      const isChecked = !!checkedItems[item.id];
                      const currentAns = itemAnswers[item.id] || {
                        statusValue: getDefaultStatusForType(item.responseType),
                        detailedDesc: '',
                        isAnomaly: false,
                      };
                      const options = getOptionsForType(item.responseType);

                      return (
                        <div className="clean-check-row" key={item.id}>
                          <div className="clean-check-main">
                            <div
                              className="clean-check-left"
                              onClick={() =>
                                setCheckedItems((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                              }
                            >
                              <div className={`square-checkbox ${isChecked ? 'checked' : ''}`}>
                                {isChecked && <Check size={15} strokeWidth={3} />}
                              </div>
                              <span className={`clean-check-text ${isChecked ? 'checked' : ''}`}>
                                {item.label}
                              </span>
                            </div>

                            <div className="status-pills">
                              {options.map((opt) => {
                                const isOptSelected = currentAns.statusValue === opt.value;
                                return (
                                  <button
                                    type="button"
                                    key={opt.value}
                                    className={`status-pill-btn ${isOptSelected ? opt.style : ''}`}
                                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                                    onClick={() => {
                                      setCheckedItems((prev) => ({ ...prev, [item.id]: true }));
                                      setItemAnswers((prev) => ({
                                        ...prev,
                                        [item.id]: { ...currentAns, statusValue: opt.value },
                                      }));
                                    }}
                                  >
                                    {isOptSelected && <Check size={14} strokeWidth={3} />}
                                    <span>{opt.label}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="clean-obs-line">
                            <input
                              type="text"
                              placeholder={lang === 'ar' ? 'ملاحظة حول هذا العنصر (اختياري)...' : 'Note / Observation (optionnel)...'}
                              value={currentAns.detailedDesc}
                              onChange={(e) =>
                                setItemAnswers((prev) => ({
                                  ...prev,
                                  [item.id]: { ...currentAns, detailedDesc: e.target.value },
                                }))
                              }
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}

                <div className="synthese-box">
                  <div className="synthese-header">{t.syntheseHeader}</div>
                  <div className="synthese-body">
                    <div className="form-group">
                      <label>{t.globalLevelLabel}</label>
                      <div className="synthese-checkbox-group">
                        {[
                          { value: 'SATISFAISANT', label: t.satisfaisant },
                          { value: 'A_AMELIORER', label: t.aAmeliorer },
                          { value: 'CRITIQUE', label: t.critique },
                        ].map((lvl) => {
                          const isSelected = globalLevel === lvl.value;
                          return (
                            <div
                              key={lvl.value}
                              className={`synthese-check-option ${isSelected ? 'checked' : ''}`}
                              onClick={() => setGlobalLevel(lvl.value)}
                            >
                              <div className={`square-checkbox ${isSelected ? 'checked' : ''}`}>
                                {isSelected && <Check size={14} strokeWidth={3} />}
                              </div>
                              <span>{lvl.label}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="form-group" style={{ marginTop: '1rem' }}>
                      <label>{t.immediateActionsLabel}</label>
                      <div className="synthese-checkbox-group">
                        <div
                          className={`synthese-check-option ${immediateActionsReq ? 'checked' : ''}`}
                          onClick={() => setImmediateActionsReq(true)}
                        >
                          <div className={`square-checkbox ${immediateActionsReq ? 'checked' : ''}`}>
                            {immediateActionsReq && <Check size={14} strokeWidth={3} />}
                          </div>
                          <span>{t.yes}</span>
                        </div>
                        <div
                          className={`synthese-check-option ${!immediateActionsReq ? 'checked' : ''}`}
                          onClick={() => setImmediateActionsReq(false)}
                        >
                          <div className={`square-checkbox ${!immediateActionsReq ? 'checked' : ''}`}>
                            {!immediateActionsReq && <Check size={14} strokeWidth={3} />}
                          </div>
                          <span>{t.no}</span>
                        </div>
                      </div>
                    </div>

                    <div className="form-group" style={{ marginTop: '1.25rem' }}>
                      <label>{t.stationDescLabel}</label>
                      <textarea
                        rows={5}
                        placeholder={t.stationDescPlaceholder}
                        value={stationStateSummary}
                        onChange={(e) => setStationStateSummary(e.target.value)}
                      />
                    </div>

                    <div className="synthese-meta-grid">
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>{t.stationField}</label>
                        <input
                          type="text"
                          value={
                            selectedInspStationObj
                              ? `${selectedInspStationObj.code} - ${selectedInspStationObj.name}`
                              : lang === 'ar'
                              ? 'اختر المحطة من الأعلى'
                              : 'Sélectionnez une station ci-dessus'
                          }
                          readOnly
                          style={{ background: '#e2e8f0', fontWeight: 700 }}
                        />
                      </div>

                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>{t.dayDateField}</label>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          <input
                            type="text"
                            value={getDayName(inspDate)}
                            readOnly
                            style={{ width: '115px', background: '#e2e8f0', fontWeight: 700 }}
                          />
                          <input type="date" value={inspDate} onChange={(e) => setInspDate(e.target.value)} />
                        </div>
                      </div>

                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>{t.nameRoleField}</label>
                        <input
                          type="text"
                          value={inspectorNomFonction}
                          onChange={(e) => setInspectorNomFonction(e.target.value)}
                        />
                      </div>

                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label>{t.signatureField}</label>
                        <div className="signature-placeholder">{t.signatureBoxText}</div>
                      </div>
                    </div>

                    <div className="bottom-action-bar">
                      <button type="button" className="btn-gold" disabled={submittingInsp} onClick={() => saveInspectionToSite(true)}>
                        <Download size={18} />
                        <span>{t.downloadPdfBtn}</span>
                      </button>

                      <button type="button" className="btn-primary" disabled={submittingInsp} onClick={() => saveInspectionToSite(false)}>
                        <Save size={18} />
                        <span>{t.saveInSiteBtn}</span>
                      </button>

                      <button type="button" className="btn-urgent" onClick={handleSendEmergencyToManager}>
                        <Send size={18} />
                        <span>{t.sendUrgentBtn}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'report-view' && selectedReport && (
            <div className="panel">
              <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <button className="btn-outline" onClick={() => setActiveTab('inspections')}>
                  ← {t.navArchives}
                </button>
                <button className="btn-gold" onClick={() => window.print()}>
                  <Printer size={18} />
                  <span>{t.downloadPdfBtn}</span>
                </button>
              </div>

              <div style={{ border: '2px solid var(--naftal-blue)', padding: '2rem', borderRadius: '10px', background: 'white' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '4px solid var(--naftal-yellow)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <NaftalOfficialLogo width={115} height={54} />
                    <div>
                      <h1 style={{ color: 'var(--naftal-blue)', fontSize: '1.5rem', fontWeight: 800 }}>MY NAFTAL</h1>
                      <p style={{ fontWeight: 700, color: '#475569', fontSize: '0.85rem' }}>
                        CHECK-LIST VISITE / INSPECTION – STATION SERVICE
                      </p>
                    </div>
                  </div>
                  <div style={{ textAlign: 'end' }}>
                    <p><strong>Réf :</strong> {selectedReport.reference}</p>
                    <p>
                      <strong>Date :</strong>{' '}
                      {getDayName(selectedReport.customDate || selectedReport.inspectionDate)}{' '}
                      {new Date(selectedReport.customDate || selectedReport.inspectionDate).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </div>

                <table>
                  <thead>
                    <tr>
                      <th style={{ width: '40px' }}>#</th>
                      <th>Rubrique / Élément contrôlé</th>
                      <th>État</th>
                      <th>Observation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedReport.results?.map((res: any) => (
                      <tr key={res.id}>
                        <td>{res.checklistItem?.orderIndex}</td>
                        <td>
                          <small style={{ color: '#64748b' }}>{res.checklistItem?.sectionTitle}</small><br />
                          <strong>{res.checklistItem?.label}</strong>
                        </td>
                        <td><strong>✓ {res.statusValue}</strong></td>
                        <td>{res.detailedDesc || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div style={{ marginTop: '2rem', border: '1.5px solid #0f172a', borderRadius: '6px', overflow: 'hidden' }}>
                  <div style={{ background: '#334155', color: 'white', padding: '0.5rem 1rem', fontWeight: 800 }}>
                    SYNTHÈSE GLOBALE & DESCRIPTION COMPLÈTE DE LA STATION
                  </div>
                  <div style={{ padding: '1.25rem', lineHeight: 1.9 }}>
                    <div>
                      <strong>Niveau global de la station :</strong>{' '}
                      <span style={{ marginInlineStart: '1rem', fontWeight: 700 }}>
                        {selectedReport.globalLevel === 'SATISFAISANT' ? '☑' : '☐'} Satisfaisant
                      </span>
                      <span style={{ marginInlineStart: '1.25rem', fontWeight: 700 }}>
                        {selectedReport.globalLevel === 'A_AMELIORER' ? '☑' : '☐'} À améliorer
                      </span>
                      <span style={{ marginInlineStart: '1.25rem', fontWeight: 700 }}>
                        {selectedReport.globalLevel === 'CRITIQUE' ? '☑' : '☐'} Critique
                      </span>
                    </div>

                    <div style={{ marginTop: '0.4rem' }}>
                      <strong>Actions immédiates nécessaires :</strong>{' '}
                      <span style={{ marginInlineStart: '1rem', fontWeight: 700 }}>
                        {selectedReport.immediateActionsReq ? '☑' : '☐'} Oui
                      </span>
                      <span style={{ marginInlineStart: '1.25rem', fontWeight: 700 }}>
                        {!selectedReport.immediateActionsReq ? '☑' : '☐'} Non
                      </span>
                    </div>

                    {selectedReport.immediateActionsDesc && (
                      <div style={{ marginTop: '0.75rem', padding: '0.85rem', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '6px' }}>
                        <strong>Description complète de l'état de la station (Mobilier, lubrifiants, équipements...) :</strong>
                        <p style={{ marginTop: '0.35rem', fontWeight: 600, whiteSpace: 'pre-line' }}>
                          {selectedReport.immediateActionsDesc}
                        </p>
                      </div>
                    )}

                    <div style={{ marginTop: '1rem', display: 'grid', gridTemplateColumns: '180px 1fr', gap: '0.4rem' }}>
                      <strong>Station :</strong>
                      <span style={{ borderBottom: '1px dotted #475569', fontWeight: 700 }}>
                        {selectedReport.station?.code} - {selectedReport.station?.name} ({selectedReport.station?.wilaya})
                      </span>

                      <strong>Jour & Date :</strong>
                      <span style={{ borderBottom: '1px dotted #475569', fontWeight: 700 }}>
                        {getDayName(selectedReport.customDate || selectedReport.inspectionDate)}{' '}
                        {new Date(selectedReport.customDate || selectedReport.inspectionDate).toLocaleDateString('fr-FR')}
                      </span>

                      <strong>Nom et fonction :</strong>
                      <span style={{ borderBottom: '1px dotted #475569', fontWeight: 700 }}>
                        {selectedReport.customNomFonction ||
                          `${selectedReport.inspector?.firstName} ${selectedReport.inspector?.lastName} (${selectedReport.inspector?.matricule})`}
                      </span>

                      <strong>Signature :</strong>
                      <span style={{ height: '55px', borderBottom: '1px dotted #475569' }}></span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'findings' && (
            <div className="panel">
              <div className="panel-header">
                <h3>{user.role === 'AGENT_STATION' ? (lang === 'ar' ? 'متابعة تبليغاتي' : 'Mes Signalements') : t.navFindings}</h3>
                {user.role !== 'CHEF_EQUIPEMENT' && (
                  <button className="btn-gold" onClick={() => setActiveTab('new-finding')}>
                    <PlusCircle size={16} />
                    <span>{t.navReportIssue}</span>
                  </button>
                )}
              </div>

              {activeInterventionFindingId && isEquipement && (
                <form onSubmit={handleCreateIntervention} style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '10px', border: '1.5px solid var(--naftal-blue)', marginBottom: '1.5rem' }}>
                  <h4 style={{ color: 'var(--naftal-blue)', marginBottom: '0.75rem' }}>
                    {lang === 'ar' ? `تسجيل تدخل تقني (#${activeInterventionFindingId})` : `Enregistrer une Intervention Technique (#${activeInterventionFindingId})`}
                  </h4>
                  <div className="form-group">
                    <label>{lang === 'ar' ? 'تقرير التدخل التقني *' : "Rapport d'intervention technique *"}</label>
                    <textarea rows={3} value={techReport} onChange={(e) => setTechReport(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label>{t.photoLabel}</label>
                    <input type="file" accept="image/*" onChange={(e) => setTechPhoto(e.target.files?.[0] || null)} />
                  </div>
                  <div className="form-group">
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                      <input type="checkbox" checked={isResolved} onChange={(e) => setIsResolved(e.target.checked)} style={{ width: 'auto' }} />
                      {lang === 'ar' ? 'تم حل المشكل نهائياً' : 'Problème définitivement résolu'}
                    </label>
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button type="submit" className="btn-primary">{lang === 'ar' ? 'تأكيد التدخل' : "Valider l'intervention"}</button>
                    <button type="button" className="btn-outline" onClick={() => setActiveInterventionFindingId(null)}>
                      {lang === 'ar' ? 'إلغاء' : 'Annuler'}
                    </button>
                  </div>
                </form>
              )}

              <div className="table-responsive">
                <table>
                  <thead>
                    <tr>
                      <th>Réf</th>
                      <th>{lang === 'ar' ? 'المشكل' : 'Problème'}</th>
                      <th>Photo</th>
                      <th>Station</th>
                      <th>Département</th>
                      <th>Priorité</th>
                      <th>Statut</th>
                      {(isAdmin || isEquipement) && <th>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {findings.map((f) => (
                      <tr key={f.id}>
                        <td><strong>{f.reference}</strong></td>
                        <td>
                          <strong>{f.title}</strong>
                          <div style={{ fontSize: '0.82rem', color: '#64748b' }}>{f.description}</div>
                          {f.interventions?.length > 0 && (
                            <div style={{ fontSize: '0.8rem', color: '#15803d', marginTop: '4px', fontWeight: 600 }}>
                              ✓ {f.interventions[f.interventions.length - 1].technicalReport}
                            </div>
                          )}
                        </td>
                        <td>
                          {f.attachments?.length > 0 ? (
                            <a href={f.attachments[0].fileUrl} target="_blank" rel="noreferrer">
                              <img
                                src={f.attachments[0].fileUrl}
                                alt="Anomalie"
                                style={{ width: '52px', height: '52px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                              />
                            </a>
                          ) : (
                            '-'
                          )}
                        </td>
                        <td>[{f.station?.wilaya}] {f.station?.name}</td>
                        <td>{f.department?.name}</td>
                        <td>
                          <span className={`badge ${f.priority === 'URGENTE' ? 'danger' : f.priority === 'HAUTE' ? 'warn' : ''}`}>
                            {f.priority}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${f.status === 'RESOLU' || f.status === 'CLOTURE' ? 'ok' : f.status === 'REJETE' ? 'danger' : 'warn'}`}>
                            {f.status}
                          </span>
                        </td>
                        {(isAdmin || isEquipement) && (
                          <td>
                            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                              {isAdmin && f.status === 'NOUVEAU' && (
                                <>
                                  <button className="btn-gold" style={{ padding: '0.4rem 0.7rem', fontSize: '0.78rem' }} onClick={() => handleUpdateFindingStatus(f.id, 'AFFECTE')}>
                                    {lang === 'ar' ? 'توجيه' : 'Affecter'}
                                  </button>
                                  <button className="btn-danger-sm" onClick={() => handleUpdateFindingStatus(f.id, 'REJETE')}>
                                    {lang === 'ar' ? 'رفض' : 'Rejeter'}
                                  </button>
                                </>
                              )}
                              {isEquipement && (f.status === 'AFFECTE' || f.status === 'EN_COURS' || f.status === 'NOUVEAU') && (
                                <button
                                  className="btn-primary"
                                  style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}
                                  onClick={() => setActiveInterventionFindingId(f.id)}
                                >
                                  <Wrench size={13} />
                                  <span>{lang === 'ar' ? 'تدخل تقني' : 'Intervenir'}</span>
                                </button>
                              )}
                              {isAdmin && f.status === 'RESOLU' && (
                                <button className="btn-gold" style={{ padding: '0.4rem 0.7rem', fontSize: '0.78rem' }} onClick={() => handleUpdateFindingStatus(f.id, 'CLOTURE')}>
                                  {lang === 'ar' ? 'إغلاق' : 'Clôturer'}
                                </button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'new-finding' && (
            <div className="panel">
              <div className="panel-header">
                <h3>{t.reportIssueTitle}</h3>
              </div>
              <form onSubmit={handleCreateFinding} style={{ maxWidth: '680px' }}>
                <div className="form-group">
                  <label>{t.searchStationLabel} *</label>
                  <StationSearchSelect stations={stations} value={stationId} onChange={setStationId} lang={lang} required />
                </div>
                <div className="form-group">
                  <label>{t.categoryLabel}</label>
                  <select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} required>
                    <option value="">-- {lang === 'ar' ? 'اختر القسم' : 'Sélectionner'} --</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>{t.issueTitleLabel}</label>
                  <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label>{t.issueDescLabel}</label>
                  <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label>
                    <Camera size={16} style={{ verticalAlign: 'middle', marginInlineEnd: '6px' }} />
                    {t.photoLabel}
                  </label>
                  <input type="file" accept="image/*" onChange={(e) => setFindingPhoto(e.target.files?.[0] || null)} />
                </div>
                <div className="form-group">
                  <label>{t.priorityLabel}</label>
                  <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                    <option value="BASSE">Basse</option>
                    <option value="MOYENNE">Moyenne</option>
                    <option value="HAUTE">Haute</option>
                    <option value="URGENTE">Urgente</option>
                  </select>
                </div>
                <button type="submit" className="btn-primary" disabled={uploadingFinding}>
                  {t.submitIssueBtn}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'users' && isAdmin && (
            <div className="panel">
              <div className="panel-header">
                <h3>{t.navUsers}</h3>
                <button className="btn-gold" onClick={() => setShowAddUser(!showAddUser)}>
                  <UserPlus size={16} />
                  <span>{lang === 'ar' ? 'إنشاء حساب' : 'Créer un compte'}</span>
                </button>
              </div>

              {showAddUser && (
                <form onSubmit={handleCreateUser} style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '10px', border: '1px solid #cbd5e1', marginBottom: '1.5rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                    <div className="form-group">
                      <label>Matricule *</label>
                      <input type="text" value={uMatricule} onChange={(e) => setUMatricule(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label>{lang === 'ar' ? 'الاسم *' : 'Prénom *'}</label>
                      <input type="text" value={uFirstName} onChange={(e) => setUFirstName(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label>{lang === 'ar' ? 'اللقب *' : 'Nom *'}</label>
                      <input type="text" value={uLastName} onChange={(e) => setULastName(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label>Email *</label>
                      <input type="email" value={uEmail} onChange={(e) => setUEmail(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label>{lang === 'ar' ? 'كلمة السر *' : 'Mot de passe *'}</label>
                      <input type="text" value={uPassword} onChange={(e) => setUPassword(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label>{lang === 'ar' ? 'الدور / الصلاحية *' : 'Rôle *'}</label>
                      <select value={uRoleName} onChange={(e) => setURoleName(e.target.value)}>
                        <option value="AGENT_STATION">Agent Station</option>
                        <option value="CHEF_COMMERCIAL">Chef Commercial</option>
                        <option value="CHEF_EQUIPEMENT">Chef d'Équipement</option>
                        <option value="ADMINISTRATEUR">Administrateur</option>
                      </select>
                    </div>
                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label>{lang === 'ar' ? 'المحطة المخصصة (اختياري)' : 'Station Affectée (Optionnel)'}</label>
                      <StationSearchSelect stations={stations} value={uStationId} onChange={setUStationId} lang={lang} />
                    </div>
                  </div>
                  <button type="submit" className="btn-primary">{lang === 'ar' ? 'حفظ الحساب' : 'Créer le compte'}</button>
                </form>
              )}

              <div className="table-responsive">
                <table>
                  <thead>
                    <tr>
                      <th>Matricule</th>
                      <th>{lang === 'ar' ? 'الاسم واللقب' : 'Nom & Prénom'}</th>
                      <th>Email</th>
                      <th>Rôle</th>
                      <th>Station</th>
                      <th>Statut</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersList.map((u) => (
                      <tr key={u.id}>
                        <td><strong>{u.matricule}</strong></td>
                        <td>{u.firstName} {u.lastName}</td>
                        <td>{u.email}</td>
                        <td><span className="badge">{u.role?.name}</span></td>
                        <td>{u.station ? `${u.station.code} - ${u.station.name}` : 'Toutes'}</td>
                        <td><span className={`badge ${u.isActive ? 'ok' : 'danger'}`}>{u.isActive ? 'Actif' : 'Désactivé'}</span></td>
                        <td>
                          {u.email !== user.email && (
                            <button className="btn-outline" onClick={() => handleToggleUserStatus(u.id)}>
                              {u.isActive ? (lang === 'ar' ? 'تعطيل' : 'Désactiver') : (lang === 'ar' ? 'تفعيل' : 'Activer')}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;