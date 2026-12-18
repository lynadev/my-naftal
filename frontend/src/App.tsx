import { useState, useEffect, useRef, useMemo, type FormEvent } from 'react';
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
  Languages,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import './App.css';

const API_URL = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : 'http://localhost:5000/api';

type Lang = 'fr' | 'ar';
type SectionType = 'boolean' | 'products' | 'rh';

interface InspectionItem {
  id: string;
  label: string;
  category?: string;
}

interface InspectionSection {
  id: string;
  code: string;
  title: string;
  type: SectionType;
  totalPoints: number;
  items: InspectionItem[];
}

const OFFICIAL_CHECKLIST: InspectionSection[] = [
  {
    id: 'gestion',
    code: '1',
    title: 'VOLET GESTION ET DOCUMENTS',
    type: 'boolean',
    totalPoints: 25,
    items: [
      { id: 'g1', label: 'Le port obligatoire de la tenue de travail par l’ensemble du personnel de la GD' },
      { id: 'g2', label: 'Le port obligatoire du badge par l’ensemble du personnel de la GD' },
      { id: 'g3', label: 'L’affichage obligatoire du planning de travail dans S/S GD' },
      { id: 'g4', label: 'Présences des fiches de stock (016) renseignées pour tous les produits obligatoires' },
      { id: 'g5', label: 'Vérifier que chaque agent a reçu sa fiche de poste' },
      { id: 'g6', label: 'Fonctionnement du système de paiement électronique NAFTALcard' },
      { id: 'g7', label: 'Autorisation d’Exploitation de la Station' },
      { id: 'g8', label: 'Registre de commerce secondaire' },
      { id: 'g9', label: 'Note de service pour les conditions de dépotage des carburants dans les S/S GD' },
      { id: 'g10', label: 'Visite de l’ENACT (date de passage)' },
      { id: 'g11', label: 'Dernière réépreuve de la citerne GPLc (PV N°)' },
      { id: 'g12_1', label: 'Doléances', category: '12.1 Registres de fonctionnements' },
      { id: 'g12_2', label: 'Cahier d’inspection', category: '12.1 Registres de fonctionnements' },
      { id: 'g12_3', label: 'Suivi des réceptions carburantes', category: '12.1 Registres de fonctionnements' },
      { id: 'g12_4', label: 'Suivi des écarts carburants par brigade', category: '12.1 Registres de fonctionnements' },
      { id: 'g12_5', label: 'Suivi des versements Recettes/Marges/Excédents & BLF', category: '12.1 Registres de fonctionnements' },
      { id: 'g13_1', label: 'Livre de paie', category: '12.2 Registres légaux (Loi 90-11)' },
      { id: 'g13_2', label: 'Registre des congés payés', category: '12.2 Registres légaux (Loi 90-11)' },
      { id: 'g13_3', label: 'Registre du personnel', category: '12.2 Registres légaux (Loi 90-11)' },
      { id: 'g13_4', label: 'Registre des accidents de travail', category: '12.2 Registres légaux (Loi 90-11)' },
      { id: 'g13_5', label: 'Vérifications techniques des installations & équipements', category: '12.2 Registres légaux (Loi 90-11)' },
      { id: 'g13_6', label: 'Hygiène, sécurité et médecine de travail', category: '12.2 Registres légaux (Loi 90-11)' },
      { id: 'g13_7', label: 'Observations et mise en demeure', category: '12.2 Registres légaux (Loi 90-11)' },
      { id: 'g13_8', label: 'Travailleurs étrangers', category: '12.2 Registres légaux (Loi 90-11)' },
    ],
  },
  {
    id: 'box-gerance',
    code: '2',
    title: 'BOX DE GERANCE',
    type: 'boolean',
    totalPoints: 15,
    items: [
      { id: 'bg1', label: 'Plaque de signalisation du box de gérance' },
      { id: 'bg2', label: 'Rangement du bureau' },
      { id: 'bg3', label: 'Mobilier de bureau' },
      { id: 'bg4', label: 'Matériel informatique et bureautique' },
      { id: 'bg5', label: 'Peinture de bureau' },
      { id: 'bg6', label: 'Eclairage' },
      { id: 'bg7', label: 'Placement de stores' },
      { id: 'bg8', label: 'Climatiseur opérationnel' },
      { id: 'bg9', label: 'Ligne téléphonique et lignes spécialisées' },
      { id: 'bg10', label: 'Liaison 3G / 4G' },
      { id: 'bg11', label: 'Extincteur type CO2' },
      { id: 'bg12', label: 'Présence de lampe torche et couverture anti-feu' },
      { id: 'bg13', label: 'Sirène d’alarme opérationnelle' },
      { id: 'bg14', label: 'Présence de boite à pharmacie' },
      { id: 'bg15', label: 'Fonctionnalité du coffre-fort' },
    ],
  },
  {
    id: 'local-technique',
    code: '3',
    title: 'LOCAL TECHNIQUE',
    type: 'boolean',
    totalPoints: 7,
    items: [
      { id: 'lt1', label: 'Aspect général, état de propreté' },
      { id: 'lt2', label: 'Etat de l’Armoire électrique (composants, étanchéité, fermeture)' },
      { id: 'lt3', label: 'Fonctionnalité du variateur de vitesse' },
      { id: 'lt4', label: 'Fonctionnalité du stabilisateur de courant' },
      { id: 'lt5', label: 'Fonctionnalité de l’onduleur en mode online' },
      { id: 'lt6', label: 'Etat Local Télécom' },
      { id: 'lt7', label: 'Extincteur type CO2' },
    ],
  },
  {
    id: 'produits',
    code: '4',
    title: 'VOLET PRODUITS',
    type: 'products',
    totalPoints: 21,
    items: [
      { id: 'p1', label: 'S/Plomb', category: 'CARBURANTS' },
      { id: 'p2', label: 'Gasoil', category: 'CARBURANTS' },
      { id: 'p3', label: 'GPL/c', category: 'CARBURANTS' },
      { id: 'p4', label: 'HME', category: 'LUBRIFIANTS' },
      { id: 'p5', label: 'HMD', category: 'LUBRIFIANTS' },
      { id: 'p6', label: 'HTR', category: 'LUBRIFIANTS' },
      { id: 'p7', label: 'SPA', category: 'LUBRIFIANTS' },
      { id: 'p8', label: 'GRS', category: 'LUBRIFIANTS' },
      { id: 'p9', label: 'B03', category: 'GPL' },
      { id: 'p10', label: 'B06', category: 'GPL' },
      { id: 'p11', label: 'B13', category: 'GPL' },
      { id: 'p12', label: 'PTR', category: 'PNEUMATIQUES' },
      { id: 'p13', label: 'PCT', category: 'PNEUMATIQUES' },
      { id: 'p14', label: 'PPL', category: 'PNEUMATIQUES' },
      { id: 'p15', label: 'PCY', category: 'PNEUMATIQUES' },
      { id: 'p16', label: 'LGL 2L', category: 'PRODUITS DIVERS' },
      { id: 'p17', label: 'LGL 5L', category: 'PRODUITS DIVERS' },
      { id: 'p18', label: 'GLO 2L', category: 'PRODUITS DIVERS' },
      { id: 'p19', label: 'GLO 5L', category: 'PRODUITS DIVERS' },
      { id: 'p20', label: 'EAU AC', category: 'PRODUITS DIVERS' },
      { id: 'p21', label: 'SHP 5L', category: 'PRODUITS DIVERS' },
    ],
  },
  {
    id: 'rh',
    code: '5',
    title: 'VOLET R.H. (EFFECTIF)',
    type: 'rh',
    totalPoints: 11,
    items: [
      { id: 'rh1', label: 'Chef de Station' },
      { id: 'rh2', label: 'Chef de Station Adjoint' },
      { id: 'rh3', label: 'Chef d’équipe' },
      { id: 'rh4', label: 'Caissier comptable' },
      { id: 'rh5', label: 'Animateur Vente' },
      { id: 'rh6', label: 'Employé principal aux ventes' },
      { id: 'rh7', label: 'Agent Station-service polyvalent' },
      { id: 'rh8', label: 'Pompiste encaisseur' },
      { id: 'rh9', label: 'Laveur Graisseur' },
      { id: 'rh10', label: 'Agent d’Assainissement' },
      { id: 'rh11', label: 'Agent de surveillance / Vulcanisateur' },
    ],
  },
  {
    id: 'zone-exterieure',
    code: '6',
    title: 'ZONE EXTERIEURE',
    type: 'boolean',
    totalPoints: 19,
    items: [
      { id: 'ze1', label: 'Présence de plaques de pré-signalisation de la SS' },
      { id: 'ze2', label: 'Etat Barrière d’entrée et de sortie' },
      { id: 'ze3', label: 'Etat de la Piste de circulation' },
      { id: 'ze4', label: 'Etat Clôture de la Station' },
      { id: 'ze5', label: 'Etat Panneaux d’affichages caissons/sucettes' },
      { id: 'ze6', label: 'Etat Plaques de signalisation et pictogrammes' },
      { id: 'ze7', label: 'Peinture extérieure des murs et façades' },
      { id: 'ze8', label: 'Espaces Verts (désherbages)' },
      { id: 'ze9', label: 'Etat Magasin de stockage (Intérieur / Extérieur)' },
      { id: 'ze10', label: 'Présences d’extincteurs à poudre' },
      { id: 'ze11', label: 'Etat du Totem sigle NAFTAL' },
      { id: 'ze12', label: 'Etat du Totem prix et affichages de prix' },
      { id: 'ze13', label: 'Etat de l’habillage' },
      { id: 'ze14', label: 'Etat de l’Auvent' },
      { id: 'ze15', label: 'Présences des bandes LED périphériques' },
      { id: 'ze16', label: 'Eclairage extérieur' },
      { id: 'ze17', label: 'Etat des sanitaires publics' },
      { id: 'ze18', label: 'Etat des sanitaires personnels' },
      { id: 'ze19', label: 'Réseau anti-incendie opérationnel' },
    ],
  },
  {
    id: 'zone-distribution',
    code: '7',
    title: 'ZONE DE DISTRIBUTION / ILOTS',
    type: 'boolean',
    totalPoints: 12,
    items: [
      { id: 'zd1', label: 'Etat de propreté en général' },
      { id: 'zd2', label: 'Présence des extincteurs à poudre au niveau de la zone' },
      { id: 'zd3', label: 'Etat des volucompteurs' },
      { id: 'zd4', label: 'Fonctionnalité des volucompteurs (Volucompteurs, Pistolets, Flexibles)' },
      { id: 'zd5', label: 'Etat des barres protectrices des ilots' },
      { id: 'zd6', label: 'Etat de la surface de l’ilot (plateforme)' },
      { id: 'zd7', label: 'Etat de propreté de l’aire de remplissage' },
      { id: 'zd8', label: 'Présence de bac à sable avec pelle' },
      { id: 'zd9', label: 'Présence de bac à déchets' },
      { id: 'zd10', label: 'Présentoirs produits' },
      { id: 'zd11', label: 'Rayonnages présentoirs / vitrines' },
      { id: 'zd12', label: 'Pictogramme de sécurité' },
    ],
  },
  {
    id: 'zone-stockage',
    code: '8',
    title: 'ZONE DE STOCKAGE CBR',
    type: 'boolean',
    totalPoints: 4,
    items: [
      { id: 'zs1', label: 'Etat de propreté de la niche de dépotage' },
      { id: 'zs2', label: 'Etat des portières de fermeture' },
      { id: 'zs3', label: 'Peinture des bouches de dépotage aux couleurs conventionnelles' },
      { id: 'zs4', label: 'Présence d’extincteur à poudre 50 Kg' },
    ],
  },
  {
    id: 'baie-service',
    code: '9',
    title: 'BOX BAIE DE SERVICE',
    type: 'boolean',
    totalPoints: 13,
    items: [
      { id: 'bs1', label: 'Plaque de signalisation de la Baie' },
      { id: 'bs2', label: 'Baie opérationnelle' },
      { id: 'bs3', label: 'Propreté de l’espace' },
      { id: 'bs4', label: 'Disposition des équipements / rangement' },
      { id: 'bs5', label: 'Equipements de vidange (Aspi carter, Pont élévateur...)' },
      { id: 'bs6', label: 'Equipements de nettoyage haute-pression' },
      { id: 'bs7', label: 'Compresseur' },
      { id: 'bs8', label: 'Equipements de vulcanisation' },
      { id: 'bs9', label: 'Machine de montage pneus' },
      { id: 'bs10', label: 'Présence d’extincteurs' },
      { id: 'bs11', label: 'Affichage des prestations et prix' },
      { id: 'bs12', label: 'Récupération des huiles usagées (cuve)' },
      { id: 'bs13', label: 'Taux de remplissage de la cuve' },
    ],
  },
  {
    id: 'abri-gpl',
    code: '10',
    title: 'Abri GPL B13, B06, B03',
    type: 'boolean',
    totalPoints: 5,
    items: [
      { id: 'ag1', label: 'Eclairage' },
      { id: 'ag2', label: 'Etat de Local' },
      { id: 'ag3', label: 'Etat de propreté du local' },
      { id: 'ag4', label: 'Aération' },
      { id: 'ag5', label: 'Disposition de l’extincteur à poudre' },
    ],
  },
  {
    id: 'groupe-electrogene',
    code: '11',
    title: 'Abri GROUPE ELECTROGENE',
    type: 'boolean',
    totalPoints: 7,
    items: [
      { id: 'ge1', label: 'Etat de groupe électrogène' },
      { id: 'ge2', label: 'Eclairage' },
      { id: 'ge3', label: 'Local fermé à clé' },
      { id: 'ge4', label: 'Etat de propreté du local' },
      { id: 'ge5', label: 'Aération' },
      { id: 'ge6', label: 'Disposition de l’extincteur CO2' },
      { id: 'ge7', label: 'Maintenance et contrôle périodique (Batterie, vidange, autres)' },
    ],
  },
  {
    id: 'abri-gplc',
    code: '12',
    title: 'Abri GPL/C',
    type: 'boolean',
    totalPoints: 4,
    items: [
      { id: 'gc1', label: 'Etat de la fosse réservoir GPLc (propreté)' },
      { id: 'gc2', label: 'Aération' },
      { id: 'gc3', label: 'Disposition de l’extincteur CO2' },
      { id: 'gc4', label: 'Système de refroidissement cuve GPL/c' },
    ],
  },
  {
    id: 'hors-fuel',
    code: '13',
    title: 'VOLET HORS FUEL',
    type: 'boolean',
    totalPoints: 11,
    items: [
      { id: 'hf1', label: 'Plaques de signalisation (Cafeteria / Boutique / Supérette / DAB / Prière / Sanitaires)' },
      { id: 'hf2', label: 'Présences d’extincteurs' },
      { id: 'hf3', label: 'Présence d’eau' },
      { id: 'hf4', label: 'Hygiène (Sol / Mur) pour l’ensemble des services' },
      { id: 'hf5', label: 'Disponibilité des produits (Cafeteria / Boutique / Supérette)' },
      { id: 'hf6', label: 'Affichage des menus et des prix' },
      { id: 'hf7', label: 'Climatisation pour l’ensemble des prestations' },
      { id: 'hf8', label: 'Présences des frigos' },
      { id: 'hf9', label: 'Etat de la salle de prière (H/F)' },
      { id: 'hf10', label: 'Etat des sanitaires (H/F)' },
      { id: 'hf11', label: 'Entreposages de déchets pour l’ensemble des prestations' },
    ],
  },
];

function OfficialChecklist({
  stationName,
  stationCode,
  district,
  agence,
  lang,
  onSaveLocal,
}: {
  stationName: string;
  stationCode: string;
  district: string;
  agence: string;
  lang: Lang;
  onSaveLocal: (reportData: any) => void;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [rhData, setRhData] = useState<Record<string, { org: string; reel: string }>>({});
  const [comments, setComments] = useState<Record<string, string>>({});
  const [inspectionDate, setInspectionDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [inspectorName, setInspectorName] = useState('');

  const currentSection = OFFICIAL_CHECKLIST[activeIdx];

  const sectionScore = (sec: InspectionSection) => {
    if (sec.type === 'rh') {
      const filled = sec.items.filter((i) => rhData[i.id]?.reel !== undefined && rhData[i.id]?.reel !== '').length;
      return { done: filled, total: sec.items.length, pct: sec.items.length ? Math.round((filled / sec.items.length) * 100) : 0 };
    }
    const okCount = sec.items.filter((i) => answers[i.id] === true).length;
    return { done: okCount, total: sec.items.length, pct: sec.items.length ? Math.round((okCount / sec.items.length) * 100) : 0 };
  };

  const globalScore = useMemo(() => {
    let ok = 0;
    let total = 0;
    OFFICIAL_CHECKLIST.forEach((sec) => {
      if (sec.type !== 'rh') {
        total += sec.items.length;
        ok += sec.items.filter((i) => answers[i.id] === true).length;
      }
    });
    return total ? Math.round((ok / total) * 100) : 0;
  }, [answers]);

  const handleSave = (shouldPrint: boolean) => {
    const payload = {
      id: Date.now(),
      date: inspectionDate,
      stationCode,
      stationName,
      district,
      agence,
      inspectorName,
      globalScore,
      answers,
      rhData,
      comments,
    };
    onSaveLocal(payload);
    if (shouldPrint) {
      setTimeout(() => window.print(), 250);
    } else {
      alert(lang === 'ar' ? '✅ تم حفظ تقرير التفتيش بنجاح!' : '✅ Rapport d’inspection enregistré !');
    }
  };

  return (
    <div className="official-checklist">
      <div className="oc-header">
        <div>
          <h2>MANUEL DE VISITE / INSPECTION – STATION SERVICE GD</h2>
          <p>
            <strong>{stationCode}</strong> — {stationName} | {district} – {agence}
          </p>
        </div>
        <div className="oc-global-badge">
          <span>{lang === 'ar' ? 'النسبة الإجمالية' : 'Conformité globale'}</span>
          <strong>{globalScore}%</strong>
        </div>
      </div>

      <div className="oc-meta-row no-print">
        <div className="form-group">
          <label>{lang === 'ar' ? 'تاريخ التفتيش' : 'Date d’inspection'}</label>
          <input type="date" value={inspectionDate} onChange={(e) => setInspectionDate(e.target.value)} />
        </div>
        <div className="form-group">
          <label>{lang === 'ar' ? 'اسم ووظيفة المفتش' : 'Nom & Fonction du Chef de secteur'}</label>
          <input
            type="text"
            placeholder={lang === 'ar' ? 'مثال: رئيس قطاع عنابة' : 'ex: Chef de secteur'}
            value={inspectorName}
            onChange={(e) => setInspectorName(e.target.value)}
          />
        </div>
      </div>

      <div className="oc-tabs no-print">
        {OFFICIAL_CHECKLIST.map((sec, idx) => {
          const sc = sectionScore(sec);
          return (
            <button
              key={sec.id}
              type="button"
              className={`oc-tab ${idx === activeIdx ? 'active' : ''}`}
              onClick={() => setActiveIdx(idx)}
            >
              <span className="oc-tab-code">{sec.code}</span>
              <span className="oc-tab-title">{sec.title}</span>
              <span className="oc-tab-pct">{sc.pct}%</span>
            </button>
          );
        })}
      </div>

      <div className="oc-section-card">
        <div className="oc-section-head">
          <h3>
            {currentSection.code}) {currentSection.title}
          </h3>
          <div className="oc-score-pill">
            {sectionScore(currentSection).done} / {sectionScore(currentSection).total} = {sectionScore(currentSection).pct}%
          </div>
        </div>

        {currentSection.type === 'rh' ? (
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>RESSOURCES HUMAINES</th>
                  <th>Organique</th>
                  <th>Réel</th>
                  <th>Écart (Auto)</th>
                </tr>
              </thead>
              <tbody>
                {currentSection.items.map((item) => {
                  const org = Number(rhData[item.id]?.org || 0);
                  const reel = Number(rhData[item.id]?.reel || 0);
                  const ecart = rhData[item.id]?.reel || rhData[item.id]?.org ? reel - org : 0;
                  return (
                    <tr key={item.id}>
                      <td><strong>{item.label}</strong></td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          className="oc-num-input"
                          value={rhData[item.id]?.org ?? ''}
                          onChange={(e) =>
                            setRhData((prev) => ({
                              ...prev,
                              [item.id]: { org: e.target.value, reel: prev[item.id]?.reel ?? '' },
                            }))
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          className="oc-num-input"
                          value={rhData[item.id]?.reel ?? ''}
                          onChange={(e) =>
                            setRhData((prev) => ({
                              ...prev,
                              [item.id]: { org: prev[item.id]?.org ?? '', reel: e.target.value },
                            }))
                          }
                        />
                      </td>
                      <td>
                        <span className={`badge ${ecart < 0 ? 'danger' : ecart > 0 ? 'warn' : 'ok'}`}>
                          {ecart > 0 ? `+${ecart}` : ecart}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="oc-items-list">
            {currentSection.items.map((item, idx) => {
              const val = answers[item.id];
              const isProd = currentSection.type === 'products';
              return (
                <div className="oc-item-row" key={item.id}>
                  <div className="oc-item-text">
                    <span className="oc-idx">{idx + 1}.</span>
                    <div>
                      {item.category && <small className="oc-cat">{item.category}</small>}
                      <div>{item.label}</div>
                    </div>
                  </div>
                  <div className="oc-toggle-group">
                    <button
                      type="button"
                      className={`oc-btn ${val === true ? 'ok' : ''}`}
                      onClick={() => setAnswers((p) => ({ ...p, [item.id]: true }))}
                    >
                      <Check size={14} /> {isProd ? 'Disponible' : 'Oui'}
                    </button>
                    <button
                      type="button"
                      className={`oc-btn ${val === false ? 'no' : ''}`}
                      onClick={() => setAnswers((p) => ({ ...p, [item.id]: false }))}
                    >
                      <X size={14} /> {isProd ? 'N.D.' : 'Non'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="oc-comment-box">
          <label>{lang === 'ar' ? 'ملاحظات القسم (Commentaire)' : 'Commentaire de la section :'}</label>
          <textarea
            rows={3}
            placeholder={lang === 'ar' ? 'اكتب أي ملاحظات أو تحفظات هنا...' : 'Saisissez vos observations ou réserves...'}
            value={comments[currentSection.id] || ''}
            onChange={(e) => setComments((p) => ({ ...p, [currentSection.id]: e.target.value }))}
          />
        </div>

        <div className="oc-nav-footer no-print">
          <button
            type="button"
            className="btn-outline"
            disabled={activeIdx === 0}
            onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
          >
            <ChevronLeft size={16} /> {lang === 'ar' ? 'السابق' : 'Précédent'}
          </button>

          <button
            type="button"
            className="btn-outline"
            disabled={activeIdx === OFFICIAL_CHECKLIST.length - 1}
            onClick={() => setActiveIdx((i) => Math.min(OFFICIAL_CHECKLIST.length - 1, i + 1))}
          >
            {lang === 'ar' ? 'التالي' : 'Suivant'} <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="bottom-action-bar no-print">
        <button type="button" className="btn-primary" onClick={() => handleSave(false)}>
          <Save size={18} /> {lang === 'ar' ? 'حفظ التقرير' : 'Enregistrer le rapport'}
        </button>
        <button type="button" className="btn-gold" onClick={() => handleSave(true)}>
          <Download size={18} /> {lang === 'ar' ? 'تحميل / طباعة PDF' : 'Imprimer / PDF'}
        </button>
      </div>
    </div>
  );
}

interface User {
  id: number;
  matricule: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  station?: { id: number; code: string; name: string; wilaya: string } | null;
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
    navChecklist: 'Checklist Officielle',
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
    navChecklist: 'قائمة التفتيش الرسمية',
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
  lang = 'fr',
  required = false,
}: {
  stations: any[];
  value: string;
  onChange: (stationId: string) => void;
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
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false);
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
          placeholder={lang === 'ar' ? 'ابحث باسم المحطة أو الولاية...' : 'Rechercher une station (code, wilaya, nom)...'}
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
            <div style={{ padding: '1rem', textAlign: 'center', color: '#64748b' }}>
              {lang === 'ar' ? `لا توجد محطة مطابقة لـ "${query}"` : `Aucune station trouvée pour "${query}"`}
            </div>
          ) : (
            filtered.map((st) => (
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
            ))
          )}
        </div>
      )}
    </div>
  );
}

export function App() {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem('naftal_lang') as Lang) || 'fr');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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
    'dashboard' | 'stations' | 'inspections' | 'new-inspection' | 'findings' | 'new-finding' | 'users'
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
  const [officialReports, setOfficialReports] = useState<any[]>(() =>
    JSON.parse(localStorage.getItem('naftal_official_reports') || '[]')
  );
  const [findings, setFindings] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);

  const [inspStationId, setInspStationId] = useState('');

  const [stationId, setStationId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('MOYENNE');
  const [findingPhoto, setFindingPhoto] = useState<File | null>(null);
  const [uploadingFinding, setUploadingFinding] = useState(false);

  const [showAddUser, setShowAddUser] = useState(false);
  const [uMatricule, setUMatricule] = useState('');
  const [uFirstName, setUFirstName] = useState('');
  const [uLastName, setULastName] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uPassword, setUPassword] = useState('Naftal@2026');
  const [uRoleName, setURoleName] = useState('AGENT_STATION');
  const [uStationId, setUStationId] = useState('');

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
      if (loggedUser.station?.id) setStationId(String(loggedUser.station.id));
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
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' },
    });
    return res.data.url;
  };

  const fetchDashboardData = async () => {
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };
    try {
      const [statsRes, stationsRes, inspRes, findRes, deptRes] = await Promise.all([
        axios.get(`${API_URL}/dashboard/stats`, { headers }),
        axios.get(`${API_URL}/stations`, { headers }),
        axios.get(`${API_URL}/inspections`, { headers }),
        axios.get(`${API_URL}/findings`, { headers }),
        axios.get(`${API_URL}/departments`, { headers }),
      ]);
      setStats(statsRes.data);
      setStations(stationsRes.data);
      setInspections(inspRes.data);
      setFindings(findRes.data);
      setDepartments(deptRes.data);
      if (user?.role === 'ADMINISTRATEUR') {
        const usersRes = await axios.get(`${API_URL}/users`, { headers });
        setUsersList(usersRes.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (token) fetchDashboardData();
  }, [token]);

  const handleCreateFinding = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setUploadingFinding(true);
    try {
      let photoUrl: string | null = null;
      if (findingPhoto) photoUrl = await uploadImageFile(findingPhoto);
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

  const navigateTo = (tab: typeof activeTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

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
                <button type="button" className="toggle-password-btn" onClick={() => setShowPassword(!showPassword)}>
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
  const resolutionRate =
    stats.totalFindings > 0 ? Math.round((stats.resolvedFindings / stats.totalFindings) * 100) : 100;

  return (
    <div className="app-layout">
      <div className={`sidebar-overlay ${mobileMenuOpen ? 'open' : ''}`} onClick={() => setMobileMenuOpen(false)} />

      <aside className={`sidebar no-print ${mobileMenuOpen ? 'open' : ''}`}>
        <div>
          <div className="sidebar-brand">
            <NaftalOfficialLogo width={84} height={42} />
            <div className="sidebar-brand-text">
              <h1>MY <span>NAFTAL</span></h1>
              <small>{t.portalSub}</small>
            </div>
          </div>

          <nav className="sidebar-nav">
            {isAdmin && (
              <>
                <div className="nav-section-label">{t.navSection}</div>
                <button className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => navigateTo('dashboard')}>
                  <div className="nav-item-left"><LayoutDashboard size={18} /><span>{t.navDashboard}</span></div>
                </button>
                <button className={`nav-item ${activeTab === 'stations' ? 'active' : ''}`} onClick={() => navigateTo('stations')}>
                  <div className="nav-item-left"><Fuel size={18} /><span>{t.navStations}</span></div>
                  <span className="nav-count">{stations.length}</span>
                </button>
              </>
            )}

            <div className="nav-section-label">{t.navControlSection}</div>
            {canInspect && (
              <button className={`nav-item ${activeTab === 'new-inspection' ? 'active' : ''}`} onClick={() => navigateTo('new-inspection')}>
                <div className="nav-item-left"><ClipboardCheck size={18} /><span>{t.navChecklist}</span></div>
              </button>
            )}
            <button className={`nav-item ${activeTab === 'inspections' ? 'active' : ''}`} onClick={() => navigateTo('inspections')}>
              <div className="nav-item-left"><FileText size={18} /><span>{t.navArchives}</span></div>
              <span className="nav-count">{inspections.length + officialReports.length}</span>
            </button>

            <div className="nav-section-label">{t.navMaintSection}</div>
            <button className={`nav-item ${activeTab === 'findings' ? 'active' : ''}`} onClick={() => navigateTo('findings')}>
              <div className="nav-item-left"><Wrench size={18} /><span>{t.navFindings}</span></div>
              <span className="nav-count">{findings.length}</span>
            </button>
            <button className={`nav-item ${activeTab === 'new-finding' ? 'active' : ''}`} onClick={() => navigateTo('new-finding')}>
              <div className="nav-item-left"><AlertTriangle size={18} /><span>{t.navReportIssue}</span></div>
            </button>

            {isAdmin && (
              <>
                <div className="nav-section-label">{t.navAdminSection}</div>
                <button className={`nav-item ${activeTab === 'users' ? 'active' : ''}`} onClick={() => navigateTo('users')}>
                  <div className="nav-item-left"><Users size={18} /><span>{t.navUsers}</span></div>
                  <span className="nav-count">{usersList.length}</span>
                </button>
              </>
            )}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="user-card-mini">
            <div className="user-avatar">{user.firstName[0]}{user.lastName[0]}</div>
            <div className="user-meta">
              <strong>{user.firstName} {user.lastName}</strong>
              <span>{user.role}</span>
            </div>
          </div>
          <button className="btn-sidebar-logout" onClick={handleLogout}>
            <LogOut size={16} /><span>{t.logout}</span>
          </button>
        </div>
      </aside>

      <div className="main-wrapper">
        <header className="topbar no-print">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button type="button" className="mobile-menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="topbar-title">
              <h2>{t.roleSpaceWelcome} : <span style={{ color: '#b45309' }}>{user.role}</span></h2>
              <p>{user.firstName} {user.lastName} ({user.email})</p>
            </div>
          </div>
          <div className="topbar-actions">
            <button type="button" className="lang-switch-btn dark" onClick={toggleLanguage}>
              <Languages size={16} /><span>{lang === 'fr' ? 'العربية' : 'Français'}</span>
            </button>
            <div className="topbar-badge">{t.matriculeBadge} : {user.matricule}</div>
          </div>
        </header>

        <main className="content-area">
          {user.role !== 'AGENT_STATION' && (
            <div className="kpi-grid no-print">
              <div className="kpi-card" onClick={() => navigateTo('stations')}>
                <div className="kpi-info"><span>{t.kpiStations}</span><h3>{stats.totalStations}</h3></div>
                <div className="kpi-icon-box blue"><Fuel size={24} /></div>
              </div>
              <div className="kpi-card" onClick={() => navigateTo('inspections')}>
                <div className="kpi-info"><span>{t.kpiDocs}</span><h3>{stats.totalInspections + officialReports.length}</h3></div>
                <div className="kpi-icon-box gold"><ClipboardCheck size={24} /></div>
              </div>
              <div className="kpi-card" onClick={() => navigateTo('findings')}>
                <div className="kpi-info">
                  <span>{t.kpiAlerts}</span>
                  <h3>{stats.openFindings} <small style={{ fontSize: '0.85rem', color: '#dc2626' }}>({stats.urgentFindings})</small></h3>
                </div>
                <div className="kpi-icon-box red"><AlertTriangle size={24} /></div>
              </div>
              <div className="kpi-card" onClick={() => navigateTo('findings')}>
                <div className="kpi-info"><span>{t.kpiResolution}</span><h3>{resolutionRate}%</h3></div>
                <div className="kpi-icon-box green"><CheckCircle2 size={24} /></div>
              </div>
            </div>
          )}

          {activeTab === 'dashboard' && isAdmin && (
            <div className="panel">
              <div className="panel-header">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <BarChart3 size={20} /><span>{t.conformTitle}</span>
                </h3>
                <button className="btn-gold" onClick={() => navigateTo('new-inspection')}>
                  <PlusCircle size={16} /><span>{t.openChecklistBtn}</span>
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
                        <td><span className={`badge ${f.priority === 'URGENTE' ? 'danger' : 'warn'}`}>{f.priority}</span></td>
                        <td><span className={`badge ${f.status === 'RESOLU' ? 'ok' : 'warn'}`}>{f.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'new-inspection' && canInspect && (
            <div className="panel">
              <div className="form-group no-print" style={{ marginBottom: '1.25rem' }}>
                <label>{t.searchStationLabel}</label>
                <StationSearchSelect stations={stations} value={inspStationId} onChange={setInspStationId} lang={lang} />
              </div>
              <OfficialChecklist
                stationCode={selectedInspStationObj?.code || 'GDR 2420'}
                stationName={selectedInspStationObj?.name || 'K1248'}
                district="District COM"
                agence="Agence/Antenne Annaba"
                lang={lang}
                onSaveLocal={(report) => {
                  const next = [report, ...officialReports];
                  setOfficialReports(next);
                  localStorage.setItem('naftal_official_reports', JSON.stringify(next));
                }}
              />
            </div>
          )}

          {activeTab === 'inspections' && (
            <div className="panel">
              <div className="panel-header">
                <h3>{t.navArchives}</h3>
                {canInspect && (
                  <button className="btn-gold" onClick={() => navigateTo('new-inspection')}>
                    <PlusCircle size={16} /><span>{t.openChecklistBtn}</span>
                  </button>
                )}
              </div>
              <div className="table-responsive">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Station</th>
                      <th>Inspecteur</th>
                      <th>Score</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {officialReports.map((r) => (
                      <tr key={r.id}>
                        <td>{r.date}</td>
                        <td><strong>{r.stationCode}</strong> - {r.stationName}</td>
                        <td>{r.inspectorName || '-'}</td>
                        <td><span className={`badge ${r.globalScore >= 80 ? 'ok' : r.globalScore >= 50 ? 'warn' : 'danger'}`}>{r.globalScore}%</span></td>
                        <td>
                          <button className="btn-gold" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => window.print()}>
                            <Printer size={14} /> PDF
                          </button>
                        </td>
                      </tr>
                    ))}
                    {inspections.map((insp) => (
                      <tr key={insp.id}>
                        <td>{new Date(insp.inspectionDate).toLocaleDateString('fr-FR')}</td>
                        <td>{insp.station?.code} - {insp.station?.name}</td>
                        <td>{insp.inspector?.firstName} {insp.inspector?.lastName}</td>
                        <td><span className="badge">{insp.globalLevel || 'SOUMIS'}</span></td>
                        <td>-</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'stations' && (
            <div className="panel">
              <div className="panel-header">
                <h3>{t.navStations} ({filteredStationsList.length})</h3>
                <div className="toolbar-controls">
                  <div className="search-input-box">
                    <Search size={16} />
                    <input
                      type="text"
                      placeholder={lang === 'ar' ? 'بحث...' : 'Rechercher...'}
                      value={stationSearchQuery}
                      onChange={(e) => { setStationSearchQuery(e.target.value); setStationPage(1); }}
                    />
                  </div>
                  <select
                    value={selectedWilayaFilter}
                    onChange={(e) => { setSelectedWilayaFilter(e.target.value); setStationPage(1); }}
                    style={{ padding: '0.52rem 0.85rem', borderRadius: '8px', border: '1.5px solid #cbd5e1' }}
                  >
                    <option value="">{lang === 'ar' ? 'جميع الولايات' : 'Toutes les wilayas'}</option>
                    {uniqueWilayas.map((w) => <option key={w} value={w}>{w}</option>)}
                  </select>
                </div>
              </div>
              <div className="table-responsive">
                <table>
                  <thead><tr><th>Code</th><th>Wilaya</th><th>Nom</th><th>Adresse</th></tr></thead>
                  <tbody>
                    {paginatedStations.map((st) => (
                      <tr key={st.id}>
                        <td><strong>{st.code}</strong></td>
                        <td><span className="badge">{st.wilaya}</span></td>
                        <td><strong>{st.name}</strong></td>
                        <td>{st.address}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="pagination-bar">
                <span>{(stationPage - 1) * stationsPerPage + 1} - {Math.min(stationPage * stationsPerPage, filteredStationsList.length)} / {filteredStationsList.length}</span>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn-outline" disabled={stationPage === 1} onClick={() => setStationPage((p) => p - 1)}>←</button>
                  <button className="btn-outline" disabled={stationPage >= totalStationPages} onClick={() => setStationPage((p) => p + 1)}>→</button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'findings' && (
            <div className="panel">
              <div className="panel-header">
                <h3>{t.navFindings}</h3>
                <button className="btn-gold" onClick={() => navigateTo('new-finding')}>
                  <PlusCircle size={16} /><span>{t.navReportIssue}</span>
                </button>
              </div>
              <div className="table-responsive">
                <table>
                  <thead><tr><th>Réf</th><th>Problème</th><th>Station</th><th>Priorité</th><th>Statut</th></tr></thead>
                  <tbody>
                    {findings.map((f) => (
                      <tr key={f.id}>
                        <td><strong>{f.reference}</strong></td>
                        <td><strong>{f.title}</strong><div style={{ fontSize: '0.82rem', color: '#64748b' }}>{f.description}</div></td>
                        <td>[{f.station?.wilaya}] {f.station?.name}</td>
                        <td><span className={`badge ${f.priority === 'URGENTE' ? 'danger' : 'warn'}`}>{f.priority}</span></td>
                        <td><span className={`badge ${f.status === 'RESOLU' ? 'ok' : 'warn'}`}>{f.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'new-finding' && (
            <div className="panel">
              <div className="panel-header"><h3>{t.reportIssueTitle}</h3></div>
              <form onSubmit={handleCreateFinding} style={{ maxWidth: '680px' }}>
                <div className="form-group">
                  <label>{t.searchStationLabel} *</label>
                  <StationSearchSelect stations={stations} value={stationId} onChange={setStationId} lang={lang} required />
                </div>
                <div className="form-group">
                  <label>{t.categoryLabel}</label>
                  <select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} required>
                    <option value="">--</option>
                    {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>{t.issueTitleLabel}</label><input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required /></div>
                <div className="form-group"><label>{t.issueDescLabel}</label><textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} required /></div>
                <div className="form-group"><label><Camera size={16} style={{ verticalAlign: 'middle' }} /> {t.photoLabel}</label><input type="file" accept="image/*" onChange={(e) => setFindingPhoto(e.target.files?.[0] || null)} /></div>
                <div className="form-group">
                  <label>{t.priorityLabel}</label>
                  <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                    <option value="BASSE">Basse</option>
                    <option value="MOYENNE">Moyenne</option>
                    <option value="HAUTE">Haute</option>
                    <option value="URGENTE">Urgente</option>
                  </select>
                </div>
                <button type="submit" className="btn-primary" disabled={uploadingFinding}>{t.submitIssueBtn}</button>
              </form>
            </div>
          )}

          {activeTab === 'users' && isAdmin && (
            <div className="panel">
              <div className="panel-header">
                <h3>{t.navUsers}</h3>
                <button className="btn-gold" onClick={() => setShowAddUser(!showAddUser)}>
                  <UserPlus size={16} /><span>{lang === 'ar' ? 'إنشاء حساب' : 'Créer un compte'}</span>
                </button>
              </div>
              {showAddUser && (
                <form onSubmit={handleCreateUser} style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '10px', border: '1px solid #cbd5e1', marginBottom: '1.5rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                    <div className="form-group"><label>Matricule *</label><input type="text" value={uMatricule} onChange={(e) => setUMatricule(e.target.value)} required /></div>
                    <div className="form-group"><label>Prénom *</label><input type="text" value={uFirstName} onChange={(e) => setUFirstName(e.target.value)} required /></div>
                    <div className="form-group"><label>Nom *</label><input type="text" value={uLastName} onChange={(e) => setULastName(e.target.value)} required /></div>
                    <div className="form-group"><label>Email *</label><input type="email" value={uEmail} onChange={(e) => setUEmail(e.target.value)} required /></div>
                    <div className="form-group"><label>Mot de passe *</label><input type="text" value={uPassword} onChange={(e) => setUPassword(e.target.value)} required /></div>
                    <div className="form-group">
                      <label>Rôle *</label>
                      <select value={uRoleName} onChange={(e) => setURoleName(e.target.value)}>
                        <option value="AGENT_STATION">Agent Station</option>
                        <option value="CHEF_COMMERCIAL">Chef Commercial</option>
                        <option value="CHEF_EQUIPEMENT">Chef d'Équipement</option>
                        <option value="ADMINISTRATEUR">Administrateur</option>
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="btn-primary">{lang === 'ar' ? 'حفظ الحساب' : 'Créer le compte'}</button>
                </form>
              )}
              <div className="table-responsive">
                <table>
                  <thead><tr><th>Matricule</th><th>Nom</th><th>Email</th><th>Rôle</th><th>Statut</th><th>Action</th></tr></thead>
                  <tbody>
                    {usersList.map((u) => (
                      <tr key={u.id}>
                        <td><strong>{u.matricule}</strong></td>
                        <td>{u.firstName} {u.lastName}</td>
                        <td>{u.email}</td>
                        <td><span className="badge">{u.role?.name}</span></td>
                        <td><span className={`badge ${u.isActive ? 'ok' : 'danger'}`}>{u.isActive ? 'Actif' : 'Désactivé'}</span></td>
                        <td>
                          {u.email !== user.email && (
                            <button className="btn-outline" onClick={() => handleToggleUserStatus(u.id)}>
                              {u.isActive ? 'Désactiver' : 'Activer'}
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