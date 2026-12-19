import { useState, useEffect, useMemo, type FormEvent } from 'react';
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
  LayoutDashboard,
  Fuel,
  ClipboardCheck,
  AlertTriangle,
  LogOut,
  Search,
  Check,
  X,
  Save,
  Download,
  Languages,
  Menu,
  MapPin,
  Bell,
  Settings,
  Package,
  Archive,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  TrendingUp,
  Activity,
  History,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
} from 'recharts';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import './App.css';

const API_URL = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : 'http://localhost:5000/api';

const HERO_BG_URL =
  'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1920&q=80';

type Lang = 'fr' | 'ar';
type RoleType = 'ADMINISTRATIF' | 'CHEF_SECTEUR' | 'CHEF_COMMERCIAL' | 'CHEF_STATION';
type EvalStatus = 'CONFORME' | 'NON_CONFORME' | 'NA';
type SectionType = 'checklist' | 'products' | 'rh';

const normalizeRole = (r?: any, fallback: RoleType = 'ADMINISTRATIF'): RoleType => {
  const raw = typeof r === 'string' ? r : r?.name || '';
  const upper = raw.toUpperCase();
  if (upper === 'ADMINISTRATEUR' || upper === 'ADMINISTRATIF' || upper === 'ADMIN') return 'ADMINISTRATIF';
  if (upper === 'CHEF_SECTEUR') return 'CHEF_SECTEUR';
  if (upper === 'CHEF_COMMERCIAL') return 'CHEF_COMMERCIAL';
  if (upper === 'AGENT_STATION' || upper === 'CHEF_STATION') return 'CHEF_STATION';
  return fallback;
};

interface AuditLog {
  id: number;
  date: string;
  user: string;
  role: RoleType;
  action: string;
  details: string;
}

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
  items: InspectionItem[];
}

interface Station {
  id: number;
  code: string;
  name: string;
  sector: string;
  wilaya: string;
  address: string;
  lat?: number | null;
  lng?: number | null;
  isActive: boolean;
}

interface AnomalyRecord {
  id: number;
  date: string;
  stationCode: string;
  stationName: string;
  type: 'COULAGE' | 'EXCEDENT' | 'NON_CONFORMITE';
  product?: string;
  qtePhysique?: number;
  qteComptable?: number;
  ecart?: number;
  description: string;
  status: 'OUVERTE' | 'EN_COURS' | 'RESOLUE' | 'CLOTUREE';
}

interface InspectionReport {
  id: number;
  date: string;
  year: string;
  month: string;
  stationCode: string;
  stationName: string;
  sector: string;
  inspectorName: string;
  status: 'BROUILLON' | 'FINALISEE' | 'VALIDEE';
  globalScore: number;
  sectionScores: Record<string, number>;
  answers: Record<string, EvalStatus>;
  prodQty: Record<string, { phys: string; compt: string; disp?: 'DISPONIBLE' | 'NON_DISPONIBLE' }>;
  rhData: Record<string, { org: string; reel: string }>;
  extraFields?: {
    enactDate?: string;
    gplcPvNum?: string;
    gplcPvDate?: string;
  };
  comments: Record<string, string>;
}

interface Signalement {
  id: number;
  date: string;
  stationCode: string;
  stationName: string;
  type: string;
  location: string;
  description: string;
  priority: 'BASSE' | 'MOYENNE' | 'HAUTE' | 'URGENTE';
  status: 'NOUVELLE' | 'EN_COURS' | 'EN_ATTENTE' | 'RESOLUE' | 'CLOTUREE';
}

interface Intervention {
  id: number;
  stationCode: string;
  stationName: string;
  equipment: string;
  description: string;
  responsible: string;
  startDate: string;
  endDate: string;
  cost: number;
  status: 'PLANIFIEE' | 'EN_COURS' | 'TERMINEE';
}

interface NotificationItem {
  id: number;
  date: string;
  title: string;
  message: string;
  type: 'COULAGE' | 'SIGNALEMENT' | 'INSPECTION' | 'STATION';
  isRead: boolean;
}

interface UserAccount {
  id: number;
  matricule: string;
  name: string;
  email: string;
  password?: string;
  role: RoleType;
  sector?: string;
  stationCode?: string;
  isActive: boolean;
}

const INITIAL_TIZI_STATIONS: Station[] = [
  { id: 1, code: 'GDR 1501', name: 'Draa el Mizan 1', sector: 'Tizi-Ouzou', wilaya: 'Tizi-Ouzou', address: 'Draa el Mizan', lat: 36.5364, lng: 3.8342, isActive: true },
  { id: 2, code: 'GDR 1502', name: 'Tizi-Ouzou', sector: 'Tizi-Ouzou', wilaya: 'Tizi-Ouzou', address: 'Centre Ville Tizi-Ouzou', lat: 36.7169, lng: 4.0497, isActive: true },
  { id: 3, code: 'GD R1503', name: 'Tizi-Ghenif', sector: 'Tizi-Ouzou', wilaya: 'Tizi-Ouzou', address: 'Tizi-Ghenif', lat: 36.5881, lng: 3.7736, isActive: true },
  { id: 4, code: 'GD R1504', name: 'Boghni', sector: 'Tizi-Ouzou', wilaya: 'Tizi-Ouzou', address: 'Boghni', lat: 36.5425, lng: 3.9514, isActive: true },
  { id: 5, code: 'GD R1505', name: 'AZEFFOUNE2', sector: 'Tizi-Ouzou', wilaya: 'Tizi-Ouzou', address: 'Azeffoun', lat: 36.8936, lng: 4.4197, isActive: true },
  { id: 6, code: 'GD R1506', name: 'Azeffoune', sector: 'Tizi-Ouzou', wilaya: 'Tizi-Ouzou', address: 'Azeffoun Centre', lat: 36.8962, lng: 4.4215, isActive: true },
  { id: 7, code: 'GD R1507', name: 'Boukhafla', sector: 'Tizi-Ouzou', wilaya: 'Tizi-Ouzou', address: 'Boukhafla', lat: 36.725, lng: 4.065, isActive: true },
  { id: 8, code: 'GD R1509', name: 'Larbaa Nath Irathen', sector: 'Tizi-Ouzou', wilaya: 'Tizi-Ouzou', address: 'Larbaa Nath Irathen', lat: 36.6383, lng: 4.2056, isActive: true },
  { id: 9, code: 'GD R1510', name: 'Tigzirt', sector: 'Tizi-Ouzou', wilaya: 'Tizi-Ouzou', address: 'Tigzirt', lat: 36.8933, lng: 4.1244, isActive: true },
  { id: 10, code: 'GD R1512', name: 'Draa el Mizan 2', sector: 'Tizi-Ouzou', wilaya: 'Tizi-Ouzou', address: 'Draa el Mizan', lat: 36.539, lng: 3.841, isActive: true },
  { id: 11, code: 'GD R1513', name: 'Draa Ben Khedda', sector: 'Tizi-Ouzou', wilaya: 'Tizi-Ouzou', address: 'Draa Ben Khedda', lat: 36.7347, lng: 3.9628, isActive: true },
  { id: 12, code: 'GD R1515', name: 'Beni Douala', sector: 'Tizi-Ouzou', wilaya: 'Tizi-Ouzou', address: 'Beni Douala', lat: 36.6186, lng: 4.0725, isActive: true },
  { id: 13, code: 'GD R1516', name: 'Yakourene', sector: 'Tizi-Ouzou', wilaya: 'Tizi-Ouzou', address: 'Yakourene', lat: 36.7336, lng: 4.4422, isActive: true },
  { id: 14, code: 'GD R1517', name: 'Azazga', sector: 'Tizi-Ouzou', wilaya: 'Tizi-Ouzou', address: 'Azazga', lat: 36.7447, lng: 4.3717, isActive: true },
  { id: 15, code: 'GD R1518', name: 'Ain El Hamam', sector: 'Tizi-Ouzou', wilaya: 'Tizi-Ouzou', address: 'Ain El Hammam', lat: 36.5653, lng: 4.3069, isActive: true },
  { id: 16, code: 'GD R3522', name: 'Naceria', sector: 'Tizi-Ouzou', wilaya: 'Boumerdès / Tizi-Ouzou', address: 'Naceria', lat: 36.7519, lng: 3.8358, isActive: true },
  { id: 17, code: 'GD R3523', name: 'Takdempt', sector: 'Tizi-Ouzou', wilaya: 'Tizi-Ouzou', address: 'Takdempt', lat: 36.885, lng: 4.085, isActive: true },
];

const OFFICIAL_CHECKLIST: InspectionSection[] = [
  {
    id: 'gestion',
    code: '1',
    title: 'Volet Gestion et Documents',
    type: 'checklist',
    items: [
      { id: 'g1', label: 'Port obligatoire de la tenue de travail par l’ensemble du personnel' },
      { id: 'g2', label: 'Port obligatoire du badge par l’ensemble du personnel' },
      { id: 'g3', label: 'Affichage obligatoire du planning de travail' },
      { id: 'g4', label: 'Présence des fiches de stock (016) renseignées' },
      { id: 'g5', label: 'Chaque agent a reçu sa fiche de poste' },
      { id: 'g6', label: 'Fonctionnement du paiement électronique NAFTALcard' },
      { id: 'g7', label: 'Autorisation d’Exploitation de la Station' },
      { id: 'g8', label: 'Registre de commerce secondaire' },
      { id: 'g9', label: 'Note de service conditions de dépotage' },
      { id: 'g10', label: 'Visite de l’ENACT (Date de passage)' },
      { id: 'g11', label: 'Dernière réépreuve de la citerne GPLc (PV N° / Date)' },
      { id: 'g12_1', label: 'Doléances', category: '12.1 Registres de fonctionnements' },
      { id: 'g12_2', label: 'Cahier d’inspection', category: '12.1 Registres de fonctionnements' },
      { id: 'g12_3', label: 'Suivi des réceptions carburantes', category: '12.1 Registres de fonctionnements' },
      { id: 'g12_4', label: 'Suivi des écarts carburants par brigade', category: '12.1 Registres de fonctionnements' },
      { id: 'g12_5', label: 'Suivi des versements Recettes/Marges/Excédents & BLF', category: '12.1 Registres de fonctionnements' },
      { id: 'g13_1', label: 'Livre de paie', category: '12.2 Registres légaux (Loi 90-11)' },
      { id: 'g13_2', label: 'Registre des congés payés', category: '12.2 Registres légaux (Loi 90-11)' },
      { id: 'g13_3', label: 'Registre du personnel', category: '12.2 Registres légaux (Loi 90-11)' },
      { id: 'g13_4', label: 'Registre des accidents de travail', category: '12.2 Registres légaux (Loi 90-11)' },
      { id: 'g13_5', label: 'Vérifications techniques installations & équipements', category: '12.2 Registres légaux (Loi 90-11)' },
      { id: 'g13_6', label: 'Hygiène, sécurité et médecine de travail', category: '12.2 Registres légaux (Loi 90-11)' },
      { id: 'g13_7', label: 'Observations et mise en demeure', category: '12.2 Registres légaux (Loi 90-11)' },
      { id: 'g13_8', label: 'Travailleurs étrangers', category: '12.2 Registres légaux (Loi 90-11)' },
    ],
  },
  {
    id: 'box-gerance',
    code: '2',
    title: 'Box de Gérance',
    type: 'checklist',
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
      { id: 'bg12', label: 'Lampe torche et couverture anti-feu' },
      { id: 'bg13', label: 'Sirène d’alarme opérationnelle' },
      { id: 'bg14', label: 'Boite à pharmacie' },
      { id: 'bg15', label: 'Fonctionnalité du coffre-fort' },
    ],
  },
  {
    id: 'local-technique',
    code: '3',
    title: 'Local Technique',
    type: 'checklist',
    items: [
      { id: 'lt1', label: 'Aspect général, état de propreté' },
      { id: 'lt2', label: 'Armoire électrique (composants, étanchéité, fermeture)' },
      { id: 'lt3', label: 'Fonctionnalité du variateur de vitesse' },
      { id: 'lt4', label: 'Fonctionnalité du stabilisateur de courant' },
      { id: 'lt5', label: 'Fonctionnalité de l’onduleur online' },
      { id: 'lt6', label: 'Etat Local Télécom' },
      { id: 'lt7', label: 'Extincteur type CO2' },
    ],
  },
  {
    id: 'produits',
    code: '4',
    title: 'Volet Produits',
    type: 'products',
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
    title: 'Volet RH',
    type: 'rh',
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
    title: 'Zone Extérieure',
    type: 'checklist',
    items: [
      { id: 'ze1', label: 'Plaques de pré-signalisation de la SS' },
      { id: 'ze2', label: 'Etat Barrière d’entrée et de sortie' },
      { id: 'ze3', label: 'Etat de la Piste de circulation' },
      { id: 'ze4', label: 'Etat Clôture de la Station' },
      { id: 'ze5', label: 'Panneaux d’affichages caissons/sucettes' },
      { id: 'ze6', label: 'Plaques de signalisation et pictogrammes' },
      { id: 'ze7', label: 'Peinture extérieure des murs et façades' },
      { id: 'ze8', label: 'Espaces Verts (désherbages)' },
      { id: 'ze9', label: 'Magasin de stockage (Intérieur / Extérieur)' },
      { id: 'ze10', label: 'Extincteurs à poudre' },
      { id: 'ze11', label: 'Etat du Totem sigle NAFTAL' },
      { id: 'ze12', label: 'Etat du Totem prix et affichages' },
      { id: 'ze13', label: 'Etat de l’habillage' },
      { id: 'ze14', label: 'Etat de l’Auvent' },
      { id: 'ze15', label: 'Bandes LED périphériques' },
      { id: 'ze16', label: 'Eclairage extérieur' },
      { id: 'ze17', label: 'Etat des sanitaires publics' },
      { id: 'ze18', label: 'Etat des sanitaires personnels' },
      { id: 'ze19', label: 'Réseau anti-incendie opérationnel' },
    ],
  },
  {
    id: 'zone-distribution',
    code: '7',
    title: 'Zone de Distribution / Ilots',
    type: 'checklist',
    items: [
      { id: 'zd1', label: 'Propreté en général' },
      { id: 'zd2', label: 'Extincteurs à poudre au niveau de la zone' },
      { id: 'zd3', label: 'Etat des volucompteurs' },
      { id: 'zd4', label: 'Fonctionnalité des volucompteurs, pistolets, flexibles' },
      { id: 'zd5', label: 'Barres protectrices des ilots' },
      { id: 'zd6', label: 'Surface de l’ilot (plateforme)' },
      { id: 'zd7', label: 'Propreté de l’aire de remplissage' },
      { id: 'zd8', label: 'Bac à sable avec pelle' },
      { id: 'zd9', label: 'Bac à déchets' },
      { id: 'zd10', label: 'Présentoirs produits' },
      { id: 'zd11', label: 'Rayonnages présentoirs / vitrines' },
      { id: 'zd12', label: 'Pictogramme de sécurité' },
    ],
  },
  {
    id: 'zone-stockage',
    code: '8',
    title: 'Zone de Stockage CBR',
    type: 'checklist',
    items: [
      { id: 'zs1', label: 'Propreté de la niche de dépotage' },
      { id: 'zs2', label: 'Portières de fermeture' },
      { id: 'zs3', label: 'Peinture des bouches de dépotage' },
      { id: 'zs4', label: 'Extincteur à poudre 50 Kg' },
    ],
  },
  {
    id: 'baie-service',
    code: '9',
    title: 'Box Baie de Service',
    type: 'checklist',
    items: [
      { id: 'bs1', label: 'Plaque de signalisation de la Baie' },
      { id: 'bs2', label: 'Baie opérationnelle' },
      { id: 'bs3', label: 'Propreté de l’espace' },
      { id: 'bs4', label: 'Disposition / rangement équipements' },
      { id: 'bs5', label: 'Equipements de vidange' },
      { id: 'bs6', label: 'Nettoyage haute-pression' },
      { id: 'bs7', label: 'Compresseur' },
      { id: 'bs8', label: 'Equipements de vulcanisation' },
      { id: 'bs9', label: 'Machine de montage pneus' },
      { id: 'bs10', label: 'Extincteurs' },
      { id: 'bs11', label: 'Affichage prestations et prix' },
      { id: 'bs12', label: 'Récupération des huiles usagées (cuve)' },
      { id: 'bs13', label: 'Taux de remplissage de la cuve' },
    ],
  },
  {
    id: 'abri-gpl',
    code: '10',
    title: 'Abri GPL B13, B06, B03',
    type: 'checklist',
    items: [
      { id: 'ag1', label: 'Eclairage' },
      { id: 'ag2', label: 'Etat de Local' },
      { id: 'ag3', label: 'Propreté du local' },
      { id: 'ag4', label: 'Aération' },
      { id: 'ag5', label: 'Extincteur à poudre' },
    ],
  },
  {
    id: 'groupe-electrogene',
    code: '11',
    title: 'Abri Groupe Électrogène',
    type: 'checklist',
    items: [
      { id: 'ge1', label: 'Etat de groupe électrogène' },
      { id: 'ge2', label: 'Eclairage' },
      { id: 'ge3', label: 'Local fermé à clé' },
      { id: 'ge4', label: 'Propreté du local' },
      { id: 'ge5', label: 'Aération' },
      { id: 'ge6', label: 'Extincteur CO2' },
      { id: 'ge7', label: 'Maintenance et contrôle périodique' },
    ],
  },
  {
    id: 'abri-gplc',
    code: '12',
    title: 'Abri GPL/C',
    type: 'checklist',
    items: [
      { id: 'gc1', label: 'Propreté fosse réservoir GPLc' },
      { id: 'gc2', label: 'Aération' },
      { id: 'gc3', label: 'Extincteur CO2' },
      { id: 'gc4', label: 'Système de refroidissement cuve GPL/c' },
    ],
  },
  {
    id: 'hors-fuel',
    code: '13',
    title: 'Volet Hors Fuel',
    type: 'checklist',
    items: [
      { id: 'hf1', label: 'Plaques signalisation (Cafétéria/Boutique/Prière/Sanitaires)' },
      { id: 'hf2', label: 'Extincteurs' },
      { id: 'hf3', label: 'Présence d’eau' },
      { id: 'hf4', label: 'Hygiène (Sol / Mur)' },
      { id: 'hf5', label: 'Disponibilité des produits' },
      { id: 'hf6', label: 'Affichage menus et prix' },
      { id: 'hf7', label: 'Climatisation' },
      { id: 'hf8', label: 'Frigos' },
      { id: 'hf9', label: 'Salle de prière (H/F)' },
      { id: 'hf10', label: 'Sanitaires (H/F)' },
      { id: 'hf11', label: 'Entreposage des déchets' },
    ],
  },
];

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
    <text x="82" y="99" fill="#002B5B" fontFamily="Arial Black, Impact, sans-serif" fontWeight="900" fontStyle="italic" fontSize="28" letterSpacing="1">
      NAFTAL
    </text>
  </svg>
);

type TabId =
  | 'dashboard'
  | 'map'
  | 'stations'
  | 'inspections'
  | 'products'
  | 'anomalies'
  | 'signalements'
  | 'interventions'
  | 'stats'
  | 'reports'
  | 'archives'
  | 'notifications'
  | 'users'
  | 'settings';

export function App() {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem('naftal_lang') as Lang) || 'fr');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [token, setToken] = useState<string | null>(localStorage.getItem('naftal_token'));
  const [currentUser, setCurrentUser] = useState<{
    id: number;
    matricule: string;
    firstName: string;
    lastName: string;
    email: string;
    role: RoleType;
    sector?: string;
    stationCode?: string;
  } | null>(() => {
    const s = localStorage.getItem('naftal_user');
    if (!s) return null;
    try {
      const parsed = JSON.parse(s);
      return { ...parsed, role: normalizeRole(parsed.role) };
    } catch {
      return null;
    }
  });

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [selectedStationDetail, setSelectedStationDetail] = useState<Station | null>(null);

  const [showAvgModal, setShowAvgModal] = useState(false);
  const [filterYear, setFilterYear] = useState<string>('ALL');
  const [filterMonth, setFilterMonth] = useState<string>('ALL');

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() =>
    JSON.parse(localStorage.getItem('naftal_audit_logs_v1') || '[]')
  );

  const [stations, setStations] = useState<Station[]>(() => {
    const s = localStorage.getItem('naftal_stations_v2');
    return s ? JSON.parse(s) : INITIAL_TIZI_STATIONS;
  });
  const [reports, setReports] = useState<InspectionReport[]>(() =>
    JSON.parse(localStorage.getItem('naftal_reports_v2') || '[]')
  );
  const [anomalies, setAnomalies] = useState<AnomalyRecord[]>(() =>
    JSON.parse(localStorage.getItem('naftal_anomalies_v2') || '[]')
  );
  const [signalements, setSignalements] = useState<Signalement[]>(() =>
    JSON.parse(localStorage.getItem('naftal_signalements_v2') || '[]')
  );
  const [interventions, setInterventions] = useState<Intervention[]>(() =>
    JSON.parse(localStorage.getItem('naftal_interventions_v2') || '[]')
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    JSON.parse(localStorage.getItem('naftal_notifications_v2') || '[]')
  );
  const [usersList, setUsersList] = useState<UserAccount[]>(() => {
    const s = localStorage.getItem('naftal_users_v3');
    return s
      ? JSON.parse(s)
      : [
          { id: 1, matricule: 'ADM-001', name: 'Administratif NAFTAL', email: 'admin@naftal.dz', password: 'admin', role: 'ADMINISTRATIF', isActive: true },
          { id: 2, matricule: 'SEC-015', name: 'Chef Secteur Tizi-Ouzou', email: 'secteur@naftal.dz', password: '123', role: 'CHEF_SECTEUR', sector: 'Tizi-Ouzou', isActive: true },
          { id: 3, matricule: 'COM-102', name: 'Chef Commercial', email: 'commercial@naftal.dz', password: '123', role: 'CHEF_COMMERCIAL', sector: 'Tizi-Ouzou', isActive: true },
          { id: 4, matricule: 'STN-1501', name: 'Chef Station Draa el Mizan 1', email: 'station1501@naftal.dz', password: '123', role: 'CHEF_STATION', stationCode: 'GDR 1501', isActive: true },
        ];
  });

  const [inspStationCode, setInspStationCode] = useState('GDR 1501');
  const [activeSecIdx, setActiveSecIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, EvalStatus>>({});
  const [prodQty, setProdQty] = useState<Record<string, { phys: string; compt: string; disp?: 'DISPONIBLE' | 'NON_DISPONIBLE' }>>({});
  const [rhData, setRhData] = useState<Record<string, { org: string; reel: string }>>({});
  const [comments, setComments] = useState<Record<string, string>>({});

  const [enactDate, setEnactDate] = useState('');
  const [gplcPvNum, setGplcPvNum] = useState('');
  const [gplcPvDate, setGplcPvDate] = useState('');

  const [stationSearch, setStationSearch] = useState('');
  const [newStationCode, setNewStationCode] = useState('');
  const [newStationName, setNewStationName] = useState('');
  const [newStationSector, setNewStationSector] = useState('Tizi-Ouzou');

  const [sigType, setSigType] = useState('TECHNIQUE');
  const [sigLoc, setSigLoc] = useState('');
  const [sigDesc, setSigDesc] = useState('');
  const [sigPriority, setSigPriority] = useState<'BASSE' | 'MOYENNE' | 'HAUTE' | 'URGENTE'>('MOYENNE');

  const [intStationCode, setIntStationCode] = useState('GDR 1501');
  const [intEquipment, setIntEquipment] = useState('');
  const [intDesc, setIntDesc] = useState('');
  const [intResponsible, setIntResponsible] = useState('');
  const [intCost, setIntCost] = useState('');
  const [intStartDate, setIntStartDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [intEndDate, setIntEndDate] = useState('');

  const logAction = (
    action: string,
    details: string,
    customUser?: { firstName: string; lastName: string; role: RoleType }
  ) => {
    const actor = customUser || currentUser;
    const entry: AuditLog = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      date: new Date().toLocaleString('fr-FR'),
      user: actor ? `${actor.firstName} ${actor.lastName}` : 'Système',
      role: actor ? normalizeRole(actor.role) : 'ADMINISTRATIF',
      action,
      details,
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    localStorage.setItem('naftal_lang', lang);
  }, [lang]);

  useEffect(() => { localStorage.setItem('naftal_audit_logs_v1', JSON.stringify(auditLogs)); }, [auditLogs]);
  useEffect(() => { localStorage.setItem('naftal_stations_v2', JSON.stringify(stations)); }, [stations]);
  useEffect(() => { localStorage.setItem('naftal_reports_v2', JSON.stringify(reports)); }, [reports]);
  useEffect(() => { localStorage.setItem('naftal_anomalies_v2', JSON.stringify(anomalies)); }, [anomalies]);
  useEffect(() => { localStorage.setItem('naftal_signalements_v2', JSON.stringify(signalements)); }, [signalements]);
  useEffect(() => { localStorage.setItem('naftal_interventions_v2', JSON.stringify(interventions)); }, [interventions]);
  useEffect(() => { localStorage.setItem('naftal_notifications_v2', JSON.stringify(notifications)); }, [notifications]);
  useEffect(() => { localStorage.setItem('naftal_users_v3', JSON.stringify(usersList)); }, [usersList]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const matched = usersList.find(
      (u) => u.email.toLowerCase() === loginEmail.trim().toLowerCase() && u.isActive
    );

    try {
      const res = await axios.post(`${API_URL}/auth/login`, { identifier: loginEmail, password: loginPass });
      const rawUser = res.data.user;
      const fixedRole = normalizeRole(rawUser?.role, matched?.role || 'CHEF_STATION');
      const fixedUser = {
        ...rawUser,
        role: fixedRole,
        sector: rawUser.sector || matched?.sector,
        stationCode: rawUser.stationCode || matched?.stationCode,
      };

      setToken(res.data.token);
      setCurrentUser(fixedUser);
      localStorage.setItem('naftal_token', res.data.token);
      localStorage.setItem('naftal_user', JSON.stringify(fixedUser));
      logAction('CONNEXION', `Connexion réussie (${fixedUser.email})`, fixedUser);
      setActiveTab(fixedRole === 'CHEF_COMMERCIAL' ? 'inspections' : 'dashboard');
    } catch {
      if (!matched) {
        setLoginError('Compte introuvable ou désactivé. Contactez l’Administratif.');
        return;
      }
      const [firstName, ...rest] = matched.name.split(' ');
      const sessionUser = {
        id: matched.id,
        matricule: matched.matricule,
        firstName: firstName || matched.name,
        lastName: rest.join(' ') || 'NAFTAL',
        email: matched.email,
        role: matched.role,
        sector: matched.sector,
        stationCode: matched.stationCode,
      };
      setToken('local-session');
      setCurrentUser(sessionUser);
      localStorage.setItem('naftal_token', 'local-session');
      localStorage.setItem('naftal_user', JSON.stringify(sessionUser));
      logAction('CONNEXION', `Connexion locale (${sessionUser.email})`, sessionUser);
      setActiveTab(matched.role === 'CHEF_COMMERCIAL' ? 'inspections' : 'dashboard');
    }
  };

  const handleLogout = () => {
    if (currentUser) {
      logAction('DÉCONNEXION', `Déconnexion (${currentUser.email})`);
    }
    setToken(null);
    setCurrentUser(null);
    localStorage.removeItem('naftal_token');
    localStorage.removeItem('naftal_user');
  };

  const currentSection = OFFICIAL_CHECKLIST[activeSecIdx];

  const getSectionScore = (sec: InspectionSection) => {
    if (sec.type === 'products') {
      const items = sec.items;
      const ok = items.filter((i) => prodQty[i.id]?.disp === 'DISPONIBLE').length;
      return items.length ? Math.round((ok / items.length) * 100) : 0;
    }
    if (sec.type === 'rh') {
      const filled = sec.items.filter((i) => rhData[i.id]?.reel !== undefined && rhData[i.id]?.reel !== '').length;
      return sec.items.length ? Math.round((filled / sec.items.length) * 100) : 0;
    }
    const applicable = sec.items.filter((i) => answers[i.id] !== 'NA');
    if (applicable.length === 0) return 0;
    const ok = applicable.filter((i) => answers[i.id] === 'CONFORME').length;
    return Math.round((ok / applicable.length) * 100);
  };

  const globalScore = useMemo(() => {
    const scores = OFFICIAL_CHECKLIST.filter((s) => s.type !== 'rh').map((s) => getSectionScore(s));
    return scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  }, [answers, prodQty, rhData]);

  const finalizeInspection = (status: 'BROUILLON' | 'FINALISEE') => {
    if (status === 'FINALISEE') {
      const prodSection = OFFICIAL_CHECKLIST.find((s) => s.id === 'produits')!;
      const missingProducts = prodSection.items.filter((item) => {
        const phys = prodQty[item.id]?.phys ?? '';
        const compt = prodQty[item.id]?.compt ?? '';
        return phys === '' || compt === '';
      });

      if (missingProducts.length > 0) {
        alert(
          `⚠️ Veuillez remplir obligatoirement la Quantité Physique et la Quantité Comptable pour tous les produits (${missingProducts.length} manquant(s)).`
        );
        return;
      }
    }

    const st = stations.find((s) => s.code === inspStationCode) || stations[0];
    const sectionScores: Record<string, number> = {};
    OFFICIAL_CHECKLIST.forEach((s) => { sectionScores[s.id] = getSectionScore(s); });

    const today = new Date().toISOString().split('T')[0];
    const [year, month] = today.split('-');

    const newReport: InspectionReport = {
      id: Date.now(),
      date: today,
      year,
      month,
      stationCode: st.code,
      stationName: st.name,
      sector: st.sector,
      inspectorName: currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : 'Chef Commercial',
      status,
      globalScore,
      sectionScores,
      answers: { ...answers },
      prodQty: { ...prodQty },
      rhData: { ...rhData },
      extraFields: { enactDate, gplcPvNum, gplcPvDate },
      comments: { ...comments },
    };

    setReports((prev) => [newReport, ...prev]);

    if (status === 'FINALISEE') {
      const prodSection = OFFICIAL_CHECKLIST.find((s) => s.id === 'produits')!;
      const detected: AnomalyRecord[] = [];
      prodSection.items.forEach((item) => {
        const phys = Number(prodQty[item.id]?.phys || 0);
        const compt = Number(prodQty[item.id]?.compt || 0);
        const ecart = phys - compt;
        if (ecart < 0) {
          detected.push({
            id: Date.now() + Math.floor(Math.random() * 10000),
            date: newReport.date,
            stationCode: st.code,
            stationName: st.name,
            type: 'COULAGE',
            product: item.label,
            qtePhysique: phys,
            qteComptable: compt,
            ecart,
            description: `Coulage détecté sur ${item.label} (${phys} vs ${compt})`,
            status: 'OUVERTE',
          });
        } else if (ecart > 0) {
          detected.push({
            id: Date.now() + Math.floor(Math.random() * 10000),
            date: newReport.date,
            stationCode: st.code,
            stationName: st.name,
            type: 'EXCEDENT',
            product: item.label,
            qtePhysique: phys,
            qteComptable: compt,
            ecart,
            description: `Excédent détecté sur ${item.label} (+${ecart})`,
            status: 'OUVERTE',
          });
        }
      });

      if (detected.length > 0) {
        setAnomalies((prev) => [...detected, ...prev]);
        const cCount = detected.filter((d) => d.type === 'COULAGE').length;
        if (cCount > 0) {
          setNotifications((prev) => [
            {
              id: Date.now(),
              date: newReport.date,
              title: `🚨 Alerte Coulage — ${st.code}`,
              message: `${cCount} coulage(s) détecté(s) à la station ${st.name}.`,
              type: 'COULAGE',
              isRead: false,
            },
            ...prev,
          ]);
        }
      }

      setNotifications((prev) => [
        {
          id: Date.now() + 1,
          date: newReport.date,
          title: `Inspection finalisée — ${st.code}`,
          message: `Moyenne générale : ${globalScore}% (${st.name})`,
          type: 'INSPECTION',
          isRead: false,
        },
        ...prev,
      ]);
      logAction('INSPECTION_FINALISEE', `Station ${st.code} (${globalScore}%) — ${detected.length} écart(s)`);
      alert(`✅ Inspection finalisée (${globalScore}%). ${detected.length} écart(s) enregistré(s).`);
    } else {
      logAction('INSPECTION_BROUILLON', `Brouillon enregistré pour ${st.code}`);
      alert('💾 Brouillon enregistré.');
    }
  };

  const handleValidateReport = (reportId: number) => {
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status: 'VALIDEE' } : r))
    );
    logAction('VALIDATION_RAPPORT', `Rapport #${reportId} validé officiellement`);
  };

  const handleChangeRole = (userId: number, newRole: RoleType) => {
    const target = usersList.find((u) => u.id === userId);
    setUsersList((prev) => prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));
    logAction('MODIFICATION_ROLE', `Rôle de ${target?.email} changé en ${newRole}`);
  };

  // ==================== LOGIN (sans sélecteur de rôle) ====================
  if (!token || !currentUser) {
    return (
      <div
        className="login-centered-page"
        style={{
          backgroundImage: `linear-gradient(135deg, rgba(0, 26, 56, 0.88), rgba(0, 43, 91, 0.78)), url('${HERO_BG_URL}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.5rem',
        }}
      >
        <div className="login-lang-top">
          <button type="button" className="lang-switch-btn" onClick={() => setLang(lang === 'fr' ? 'ar' : 'fr')}>
            <Languages size={17} /> {lang === 'fr' ? 'العربية' : 'Français'}
          </button>
        </div>
        <div
          className="login-card-clean"
          style={{
            borderRadius: '24px',
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.42)',
            border: '1px solid rgba(255, 230, 0, 0.4)',
            backdropFilter: 'blur(10px)',
            background: 'rgba(255, 255, 255, 0.96)',
            maxWidth: '430px',
            width: '100%',
            padding: '2.25rem',
          }}
        >
          <div className="login-logo-center">
            <NaftalOfficialLogo width={145} height={68} />
            <h1 style={{ marginTop: '0.75rem', letterSpacing: '1px' }}>MY NAFTAL</h1>
            <p style={{ color: '#475569', fontWeight: 500 }}>Smart Station Management System</p>
          </div>
          {loginError && <div className="error-alert">{loginError}</div>}
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label>Email professionnel</label>
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@naftal.dz"
                style={{ borderRadius: '12px' }}
                required
              />
            </div>
            <div className="form-group">
              <label>Mot de passe</label>
              <div className="password-wrapper">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="••••••••"
                  style={{ borderRadius: '12px' }}
                  required
                />
                <button type="button" className="toggle-password-btn" onClick={() => setShowPass(!showPass)}>
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              className="btn-primary"
              style={{ width: '100%', borderRadius: '12px', padding: '0.85rem', fontSize: '1rem', fontWeight: 700 }}
            >
              Se connecter
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ==================== FILTRAGE STRICT DES DONNÉES PAR RÔLE ====================
  const role = normalizeRole(currentUser.role);

  const allowedStations = stations.filter((s) => {
    if (role === 'ADMINISTRATIF') return true;
    if (role === 'CHEF_SECTEUR' || role === 'CHEF_COMMERCIAL') {
      const userSector = currentUser.sector || 'Tizi-Ouzou';
      return s.sector === userSector;
    }
    if (role === 'CHEF_STATION') {
      return s.code === currentUser.stationCode;
    }
    return false;
  });

  const allowedCodes = new Set(allowedStations.map((s) => s.code));

  const allowedReports = reports.filter((r) => {
    if (role === 'ADMINISTRATIF') return true;
    if (role === 'CHEF_COMMERCIAL') {
      const myName = `${currentUser.firstName} ${currentUser.lastName}`;
      return r.inspectorName === myName || allowedCodes.has(r.stationCode);
    }
    return allowedCodes.has(r.stationCode);
  });

  const allowedAnomalies = anomalies.filter((a) => allowedCodes.has(a.stationCode));
  const allowedSignalements = signalements.filter((s) => allowedCodes.has(s.stationCode));
  const allowedInterventions = interventions.filter((i) => allowedCodes.has(i.stationCode));

  const coulageCount = allowedAnomalies.filter((a) => a.type === 'COULAGE').length;
  const openSignalements = allowedSignalements.filter((s) => s.status !== 'RESOLUE' && s.status !== 'CLOTUREE').length;
  const doneInterventions = allowedInterventions.filter((i) => i.status === 'TERMINEE').length;
  const stationsWithAnomalies = new Set(
    allowedAnomalies.filter((a) => a.status !== 'CLOTUREE').map((a) => a.stationCode)
  ).size;

  const availableYears = Array.from(new Set(allowedReports.map((r) => r.year || r.date.slice(0, 4)))).sort().reverse();

  const filteredReportsForChart = allowedReports.filter((r) => {
    const y = r.year || r.date.slice(0, 4);
    const m = r.month || r.date.slice(5, 7);
    const matchYear = filterYear === 'ALL' || y === filterYear;
    const matchMonth = filterMonth === 'ALL' || m === filterMonth;
    return matchYear && matchMonth;
  });

  const avgGlobal = filteredReportsForChart.length
    ? Math.round(filteredReportsForChart.reduce((a, r) => a + r.globalScore, 0) / filteredReportsForChart.length)
    : 0;

  const stationChartData = allowedStations.map((st) => {
    const stReports = filteredReportsForChart.filter((r) => r.stationCode === st.code);
    const score = stReports.length
      ? Math.round(stReports.reduce((a, r) => a + r.globalScore, 0) / stReports.length)
      : 0;
    return { code: st.code, name: st.name, score, count: stReports.length };
  });

  const unreadNotifs = notifications.filter((n) => !n.isRead).length;

  const menuItems: Array<{ id: TabId; label: string; icon: any; roles: RoleType[]; badge?: number }> = [
    { id: 'dashboard', label: '1. Dashboard', icon: LayoutDashboard, roles: ['ADMINISTRATIF', 'CHEF_SECTEUR', 'CHEF_COMMERCIAL', 'CHEF_STATION'] },
    { id: 'map', label: '2. Carte des Stations', icon: MapPin, roles: ['ADMINISTRATIF', 'CHEF_SECTEUR'] },
    { id: 'stations', label: '3. Stations', icon: Fuel, roles: ['ADMINISTRATIF', 'CHEF_SECTEUR', 'CHEF_COMMERCIAL', 'CHEF_STATION'], badge: allowedStations.length },
    { id: 'inspections', label: '4. Inspections / Checklist', icon: ClipboardCheck, roles: ['ADMINISTRATIF', 'CHEF_COMMERCIAL'] },
    { id: 'products', label: '5. Gestion des Produits', icon: Package, roles: ['ADMINISTRATIF', 'CHEF_SECTEUR', 'CHEF_COMMERCIAL'] },
    { id: 'anomalies', label: '6. Anomalies / Coulage', icon: ShieldAlert, roles: ['ADMINISTRATIF', 'CHEF_SECTEUR', 'CHEF_COMMERCIAL', 'CHEF_STATION'], badge: allowedAnomalies.length },
    { id: 'signalements', label: '7. Signalements', icon: AlertTriangle, roles: ['ADMINISTRATIF', 'CHEF_SECTEUR', 'CHEF_STATION'], badge: openSignalements },
    { id: 'interventions', label: '8. Maintenance / Interventions', icon: Wrench, roles: ['ADMINISTRATIF', 'CHEF_SECTEUR', 'CHEF_STATION'] },
    { id: 'stats', label: '9. Statistiques', icon: BarChart3, roles: ['ADMINISTRATIF', 'CHEF_SECTEUR'] },
    { id: 'reports', label: '10. Rapports PDF', icon: FileText, roles: ['ADMINISTRATIF', 'CHEF_SECTEUR', 'CHEF_COMMERCIAL', 'CHEF_STATION'] },
    { id: 'archives', label: '11. Archives', icon: Archive, roles: ['ADMINISTRATIF', 'CHEF_SECTEUR', 'CHEF_COMMERCIAL', 'CHEF_STATION'], badge: allowedReports.length },
    { id: 'notifications', label: '12. Notifications', icon: Bell, roles: ['ADMINISTRATIF', 'CHEF_SECTEUR', 'CHEF_COMMERCIAL', 'CHEF_STATION'], badge: unreadNotifs },
    { id: 'users', label: '13. Utilisateurs', icon: Users, roles: ['ADMINISTRATIF'] },
    { id: 'settings', label: '14. Paramètres & Historique', icon: Settings, roles: ['ADMINISTRATIF'] },
  ];

  const visibleMenu = menuItems.filter((m) => m.roles.includes(role));
  const filteredStations = allowedStations.filter((s) =>
    `${s.code} ${s.name} ${s.sector} ${s.address}`.toLowerCase().includes(stationSearch.toLowerCase())
  );

  return (
    <div className="app-layout">
      <div className={`sidebar-overlay ${mobileMenuOpen ? 'open' : ''}`} onClick={() => setMobileMenuOpen(false)} />

      <aside className={`sidebar no-print ${mobileMenuOpen ? 'open' : ''}`}>
        <div>
          <div className="sidebar-brand">
            <NaftalOfficialLogo width={80} height={40} />
            <div className="sidebar-brand-text">
              <h1>MY <span>NAFTAL</span></h1>
              <small>SMART STATION SYSTEM</small>
            </div>
          </div>
          <nav className="sidebar-nav">
            {visibleMenu.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSelectedStationDetail(null);
                    setMobileMenuOpen(false);
                  }}
                >
                  <div className="nav-item-left"><Icon size={17} /><span>{item.label}</span></div>
                  {item.badge !== undefined && item.badge > 0 && <span className="nav-count">{item.badge}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="user-card-mini">
            <div className="user-avatar">{currentUser.firstName[0]}</div>
            <div className="user-meta">
              <strong>{currentUser.firstName} {currentUser.lastName}</strong>
              <span>{role}</span>
            </div>
          </div>
          <button className="btn-sidebar-logout" onClick={handleLogout}><LogOut size={16} /> Déconnexion</button>
        </div>
      </aside>

      <div className="main-wrapper">
        <header className="topbar no-print">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button type="button" className="mobile-menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="topbar-title">
              <h2>MY NAFTAL — {role}</h2>
              <p>{currentUser.email}</p>
            </div>
          </div>
          <div className="topbar-actions">
            <button type="button" className="lang-switch-btn dark" onClick={() => setLang(lang === 'fr' ? 'ar' : 'fr')}>
              <Languages size={15} /> {lang === 'fr' ? 'العربية' : 'Français'}
            </button>
            <div className="topbar-badge">Matricule : {currentUser.matricule}</div>
          </div>
        </header>

        <main
          className="content-area"
          style={activeTab === 'dashboard' ? { background: '#f1f5f9', minHeight: 'calc(100vh - 70px)' } : undefined}
        >
          {coulageCount > 0 && (
            <div className="error-alert no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRadius: '12px' }}>
              <span><strong>🚨 ALERTE COULAGE :</strong> {coulageCount} coulage(s) détecté(s) sur votre périmètre.</span>
              <button className="btn-urgent" style={{ padding: '0.35rem 0.75rem' }} onClick={() => setActiveTab('anomalies')}>Voir</button>
            </div>
          )}

          {/* ==================== DASHBOARD ==================== */}
          {activeTab === 'dashboard' && (
            <>
              <div
                style={{
                  backgroundImage: `linear-gradient(120deg, rgba(0, 32, 70, 0.92), rgba(0, 56, 118, 0.78)), url('${HERO_BG_URL}')`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  borderRadius: '18px',
                  padding: '2rem',
                  color: '#ffffff',
                  marginBottom: '1.5rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  boxShadow: '0 12px 30px rgba(0, 43, 91, 0.18)',
                  borderBottom: '4px solid #FFE600',
                }}
              >
                <div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(255,230,0,0.18)', color: '#FFE600', padding: '0.25rem 0.7rem', borderRadius: '999px', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.6rem' }}>
                    <Activity size={14} /> {role === 'CHEF_STATION' ? `STATION ${currentUser.stationCode}` : 'SUPERVISION RÉSEAU • TIZI-OUZOU'}
                  </div>
                  <h2 style={{ fontSize: '1.75rem', fontWeight: 800, margin: 0 }}>
                    Tableau de Bord — {role}
                  </h2>
                  <p style={{ margin: '0.4rem 0 0', opacity: 0.9, fontSize: '0.95rem' }}>
                    Périmètre autorisé : <strong>{allowedStations.length} station(s)</strong>, inspections et alertes coulage.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  {(role === 'ADMINISTRATIF' || role === 'CHEF_COMMERCIAL') && (
                    <button
                      className="btn-gold"
                      onClick={() => setActiveTab('inspections')}
                      style={{ borderRadius: '10px', padding: '0.7rem 1.2rem', fontWeight: 700 }}
                    >
                      <PlusCircle size={16} /> Nouvelle Inspection
                    </button>
                  )}
                  {(role === 'ADMINISTRATIF' || role === 'CHEF_SECTEUR') && (
                    <button
                      onClick={() => setActiveTab('map')}
                      style={{
                        background: 'rgba(255,255,255,0.15)',
                        color: '#fff',
                        border: '1px solid rgba(255,255,255,0.35)',
                        borderRadius: '10px',
                        padding: '0.7rem 1.1rem',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        cursor: 'pointer',
                      }}
                    >
                      <MapPin size={16} /> Carte GPS
                    </button>
                  )}
                </div>
              </div>

              <div className="kpi-grid" style={{ marginBottom: '1.5rem' }}>
                <div className="kpi-card" onClick={() => setActiveTab('stations')} style={{ borderTop: '3px solid #002b5b' }}>
                  <div className="kpi-info"><span>Stations (Périmètre)</span><h3>{allowedStations.length}</h3></div>
                  <div className="kpi-icon-box blue"><Fuel size={22} /></div>
                </div>
                <div
                  className="kpi-card"
                  style={{ cursor: 'pointer', borderTop: '3px solid #16a34a', boxShadow: showAvgModal ? '0 0 0 2px #16a34a' : undefined }}
                  onClick={() => setShowAvgModal((prev) => !prev)}
                >
                  <div className="kpi-info">
                    <span>Moyenne Générale <small style={{ color: '#16a34a', fontWeight: 700 }}>• Cliquer</small></span>
                    <h3 style={{ color: '#15803d' }}>{avgGlobal}%</h3>
                  </div>
                  <div className="kpi-icon-box green"><TrendingUp size={22} /></div>
                </div>
                <div className="kpi-card" onClick={() => setActiveTab('archives')} style={{ borderTop: '3px solid #eab308' }}>
                  <div className="kpi-info"><span>Inspections</span><h3>{allowedReports.length}</h3></div>
                  <div className="kpi-icon-box gold"><ClipboardCheck size={22} /></div>
                </div>
                <div className="kpi-card" onClick={() => setActiveTab('anomalies')} style={{ borderTop: '3px solid #dc2626' }}>
                  <div className="kpi-info"><span>Stations Anomalies</span><h3>{stationsWithAnomalies}</h3></div>
                  <div className="kpi-icon-box red"><AlertTriangle size={22} /></div>
                </div>
                <div className="kpi-card" onClick={() => setActiveTab('anomalies')} style={{ borderTop: '3px solid #b91c1c' }}>
                  <div className="kpi-info"><span>Coulages Détectés</span><h3 style={{ color: '#dc2626' }}>{coulageCount}</h3></div>
                  <div className="kpi-icon-box red"><ShieldAlert size={22} /></div>
                </div>
                <div className="kpi-card" onClick={() => setActiveTab('signalements')} style={{ borderTop: '3px solid #f59e0b' }}>
                  <div className="kpi-info"><span>Signalements actifs</span><h3>{openSignalements}</h3></div>
                  <div className="kpi-icon-box gold"><AlertTriangle size={22} /></div>
                </div>
                <div className="kpi-card" onClick={() => setActiveTab('interventions')} style={{ borderTop: '3px solid #0ea5e9' }}>
                  <div className="kpi-info"><span>Interventions faites</span><h3>{doneInterventions}</h3></div>
                  <div className="kpi-icon-box green"><Wrench size={22} /></div>
                </div>
              </div>

              {showAvgModal && (
                <div className="panel" style={{ marginBottom: '1.5rem', border: '2px solid #16a34a', borderRadius: '14px' }}>
                  <div className="panel-header" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
                    <h3>Comparaison des Moyennes Générales par Station (Historique permanent)</h3>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                      <select value={filterYear} onChange={(e) => setFilterYear(e.target.value)} style={{ padding: '0.4rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                        <option value="ALL">Toutes les années</option>
                        {availableYears.map((y) => <option key={y} value={y}>{y}</option>)}
                      </select>
                      <select value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)} style={{ padding: '0.4rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                        <option value="ALL">Tous les mois</option>
                        <option value="01">Janvier</option><option value="02">Février</option><option value="03">Mars</option>
                        <option value="04">Avril</option><option value="05">Mai</option><option value="06">Juin</option>
                        <option value="07">Juillet</option><option value="08">Août</option><option value="09">Septembre</option>
                        <option value="10">Octobre</option><option value="11">Novembre</option><option value="12">Décembre</option>
                      </select>
                      <button className="btn-outline" onClick={() => setShowAvgModal(false)}><X size={15} /></button>
                    </div>
                  </div>
                  <div style={{ width: '100%', height: 340 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stationChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="code" tick={{ fontSize: 11 }} />
                        <YAxis domain={[0, 100]} />
                        <Tooltip />
                        <Bar
                          dataKey="score"
                          name="Moyenne Générale (%)"
                          fill="#16a34a"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.25rem' }}>
                <div className="panel" style={{ borderRadius: '14px', margin: 0 }}>
                  <div className="panel-header">
                    <h3>Performance par Station</h3>
                    <span className="badge">{filteredReportsForChart.length} rapport(s)</span>
                  </div>
                  <div style={{ width: '100%', height: 320 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stationChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="code" tick={{ fontSize: 11 }} />
                        <YAxis domain={[0, 100]} />
                        <Tooltip />
                        <Bar dataKey="score" name="Score (%)" fill="#002b5b" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="panel" style={{ borderRadius: '14px', margin: 0 }}>
                  <div className="panel-header">
                    <h3>Dernières Anomalies & Alertes</h3>
                    <button className="btn-outline" style={{ padding: '0.3rem 0.65rem', fontSize: '0.8rem' }} onClick={() => setActiveTab('anomalies')}>
                      Tout voir
                    </button>
                  </div>
                  <div className="table-responsive">
                    <table>
                      <thead>
                        <tr><th>Station</th><th>Type</th><th>Écart</th></tr>
                      </thead>
                      <tbody>
                        {allowedAnomalies.slice(0, 6).map((a) => (
                          <tr key={a.id}>
                            <td><strong>{a.stationCode}</strong><div style={{ fontSize: '0.78rem', color: '#64748b' }}>{a.product || a.date}</div></td>
                            <td><span className={`badge ${a.type === 'COULAGE' ? 'danger' : 'warn'}`}>{a.type}</span></td>
                            <td><strong>{a.ecart ?? '-'}</strong></td>
                          </tr>
                        ))}
                        {allowedAnomalies.length === 0 && (
                          <tr>
                            <td colSpan={3} style={{ textAlign: 'center', color: '#64748b', padding: '2rem 0' }}>
                              ✅ Aucune anomalie critique détectée sur votre périmètre.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'map' && (role === 'ADMINISTRATIF' || role === 'CHEF_SECTEUR') && (
            <div className="panel">
              <div className="panel-header">
                <h3>Carte Interactive des Stations-Service NAFTAL ({allowedStations.length})</h3>
              </div>
              <div style={{ height: '500px', width: '100%', borderRadius: '12px', overflow: 'hidden', border: '1.5px solid #cbd5e1' }}>
                <MapContainer center={[36.7169, 4.0497]} zoom={10} style={{ height: '100%', width: '100%' }}>
                  <TileLayer
                    attribution="&copy; OpenStreetMap contributors"
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  {allowedStations.filter((s) => s.lat && s.lng).map((st) => {
                    const stAnomalies = allowedAnomalies.filter((a) => a.stationCode === st.code && a.status !== 'CLOTUREE');
                    const hasCoulage = stAnomalies.some((a) => a.type === 'COULAGE');
                    const lastRep = allowedReports.find((r) => r.stationCode === st.code);
                    return (
                      <Marker key={st.id} position={[st.lat!, st.lng!]}>
                        <Popup>
                          <div style={{ minWidth: '180px' }}>
                            <strong>{st.code} — {st.name}</strong>
                            <div>Secteur : {st.sector}</div>
                            <div>Moyenne : <strong>{lastRep ? `${lastRep.globalScore}%` : 'N/A'}</strong></div>
                            <div>Dernière inspection : {lastRep ? lastRep.date : 'Aucune'}</div>
                            <div style={{ color: hasCoulage ? '#dc2626' : '#16a34a', fontWeight: 700, marginTop: '4px' }}>
                              {hasCoulage ? `🚨 ${stAnomalies.length} Anomalie(s) / Coulage` : '✅ État normal'}
                            </div>
                            <button
                              className="btn-primary"
                              style={{ width: '100%', marginTop: '8px', padding: '0.35rem', fontSize: '0.8rem' }}
                              onClick={() => { setSelectedStationDetail(st); setActiveTab('stations'); }}
                            >
                              Ouvrir la fiche
                            </button>
                          </div>
                        </Popup>
                      </Marker>
                    );
                  })}
                </MapContainer>
              </div>
            </div>
          )}

          {activeTab === 'stations' && (
            <div className="panel">
              {selectedStationDetail ? (
                <div>
                  <button className="btn-outline" onClick={() => setSelectedStationDetail(null)}><ChevronLeft size={16} /> Retour</button>
                  <h2 style={{ margin: '1rem 0', color: '#002b5b' }}>{selectedStationDetail.code} — {selectedStationDetail.name}</h2>
                  <p><strong>Secteur :</strong> {selectedStationDetail.sector} | <strong>Adresse :</strong> {selectedStationDetail.address}</p>
                  <p><strong>GPS :</strong> {selectedStationDetail.lat ?? '-'}, {selectedStationDetail.lng ?? '-'}</p>
                </div>
              ) : (
                <>
                  <div className="panel-header">
                    <h3>Stations-Service ({filteredStations.length})</h3>
                    <div className="search-input-box">
                      <Search size={16} />
                      <input type="text" placeholder="Rechercher..." value={stationSearch} onChange={(e) => setStationSearch(e.target.value)} />
                    </div>
                  </div>
                  {role === 'ADMINISTRATIF' && (
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                      <input placeholder="Code (ex: GDR 1520)" value={newStationCode} onChange={(e) => setNewStationCode(e.target.value)} style={{ padding: '0.5rem', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                      <input placeholder="Nom de la station" value={newStationName} onChange={(e) => setNewStationName(e.target.value)} style={{ padding: '0.5rem', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                      <input placeholder="Secteur" value={newStationSector} onChange={(e) => setNewStationSector(e.target.value)} style={{ padding: '0.5rem', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                      <button
                        className="btn-gold"
                        onClick={() => {
                          if (!newStationCode || !newStationName) return;
                          setStations((p) => [...p, { id: Date.now(), code: newStationCode, name: newStationName, sector: newStationSector, wilaya: newStationSector, address: newStationName, isActive: true }]);
                          logAction('AJOUT_STATION', `Ajout de ${newStationCode} — ${newStationName}`);
                          setNewStationCode(''); setNewStationName('');
                        }}
                      >
                        <PlusCircle size={15} /> Ajouter
                      </button>
                    </div>
                  )}
                  <div className="table-responsive">
                    <table>
                      <thead><tr><th>Code</th><th>Désignation</th><th>Secteur</th><th>GPS</th><th>Action</th></tr></thead>
                      <tbody>
                        {filteredStations.map((st) => (
                          <tr key={st.id}>
                            <td><strong>{st.code}</strong></td>
                            <td>{st.name}</td>
                            <td><span className="badge">{st.sector}</span></td>
                            <td>{st.lat ? `${st.lat.toFixed(4)}, ${st.lng?.toFixed(4)}` : '-'}</td>
                            <td><button className="btn-outline" onClick={() => setSelectedStationDetail(st)}>Fiche</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === 'inspections' && (role === 'ADMINISTRATIF' || role === 'CHEF_COMMERCIAL') && (
            <div className="panel official-checklist">
              <div className="oc-header">
                <div>
                  <h2>Manuel d’Inspection Officiel — 13 Volets / 153 Points</h2>
                  <p>Station :
                    <select
                      value={inspStationCode}
                      onChange={(e) => setInspStationCode(e.target.value)}
                      style={{ marginLeft: '0.5rem', padding: '0.25rem 0.5rem', borderRadius: '6px' }}
                    >
                      {allowedStations.map((s) => <option key={s.id} value={s.code}>{s.code} — {s.name}</option>)}
                    </select>
                  </p>
                </div>
                <div className="oc-global-badge"><span>Conformité</span><strong>{globalScore}%</strong></div>
              </div>

              <div className="oc-tabs no-print">
                {OFFICIAL_CHECKLIST.map((sec, idx) => (
                  <button key={sec.id} className={`oc-tab ${idx === activeSecIdx ? 'active' : ''}`} onClick={() => setActiveSecIdx(idx)}>
                    <span className="oc-tab-code">{sec.code}</span>
                    <span>{sec.title}</span>
                    <span className="oc-tab-pct">{getSectionScore(sec)}%</span>
                  </button>
                ))}
              </div>

              <div className="oc-section-card">
                <div className="oc-section-head">
                  <h3>{currentSection.code}) {currentSection.title}</h3>
                  <span className="oc-score-pill">{getSectionScore(currentSection)}%</span>
                </div>

                {currentSection.type === 'products' ? (
                  <div className="table-responsive">
                    <table>
                      <thead>
                        <tr>
                          <th>Catégorie</th>
                          <th>Produit</th>
                          <th>Disponibilité</th>
                          <th>Qté Physique *</th>
                          <th>Qté Comptable *</th>
                          <th>Comparaison (Coulage / Excédent)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentSection.items.map((item) => {
                          const disp = prodQty[item.id]?.disp;
                          const pStr = prodQty[item.id]?.phys ?? '';
                          const cStr = prodQty[item.id]?.compt ?? '';
                          const has = pStr !== '' || cStr !== '';
                          const ecart = has ? Number(pStr || 0) - Number(cStr || 0) : 0;
                          return (
                            <tr key={item.id}>
                              <td><small className="oc-cat">{item.category}</small></td>
                              <td><strong>{item.label}</strong></td>
                              <td>
                                <div className="oc-toggle-group" style={{ flexWrap: 'nowrap' }}>
                                  <button
                                    type="button"
                                    className={`oc-btn ${disp === 'DISPONIBLE' ? 'ok' : ''}`}
                                    onClick={() =>
                                      setProdQty((p) => ({
                                        ...p,
                                        [item.id]: { phys: p[item.id]?.phys ?? '', compt: p[item.id]?.compt ?? '', disp: 'DISPONIBLE' },
                                      }))
                                    }
                                  >
                                    <Check size={13} /> Disponible
                                  </button>
                                  <button
                                    type="button"
                                    className={`oc-btn ${disp === 'NON_DISPONIBLE' ? 'no' : ''}`}
                                    onClick={() =>
                                      setProdQty((p) => ({
                                        ...p,
                                        [item.id]: { phys: p[item.id]?.phys ?? '', compt: p[item.id]?.compt ?? '', disp: 'NON_DISPONIBLE' },
                                      }))
                                    }
                                  >
                                    <X size={13} /> Non disp.
                                  </button>
                                </div>
                              </td>
                              <td>
                                <input
                                  type="number"
                                  step="any"
                                  className="oc-num-input"
                                  value={pStr}
                                  onChange={(e) =>
                                    setProdQty((p) => ({
                                      ...p,
                                      [item.id]: { phys: e.target.value, compt: p[item.id]?.compt ?? '', disp: p[item.id]?.disp },
                                    }))
                                  }
                                />
                              </td>
                              <td>
                                <input
                                  type="number"
                                  step="any"
                                  className="oc-num-input"
                                  value={cStr}
                                  onChange={(e) =>
                                    setProdQty((p) => ({
                                      ...p,
                                      [item.id]: { phys: p[item.id]?.phys ?? '', compt: e.target.value, disp: p[item.id]?.disp },
                                    }))
                                  }
                                />
                              </td>
                              <td>
                                {has ? (
                                  <span className={`badge ${ecart < 0 ? 'danger' : ecart > 0 ? 'warn' : 'ok'}`}>
                                    {ecart < 0 ? `${ecart} (COULAGE)` : ecart > 0 ? `+${ecart} (EXCÉDENT)` : '0 (CONFORME)'}
                                  </span>
                                ) : '-'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : currentSection.type === 'rh' ? (
                  <div className="table-responsive">
                    <table>
                      <thead><tr><th>Poste</th><th>Organique</th><th>Réel</th><th>Écart</th></tr></thead>
                      <tbody>
                        {currentSection.items.map((item) => {
                          const org = Number(rhData[item.id]?.org || 0);
                          const reel = Number(rhData[item.id]?.reel || 0);
                          const ec = reel - org;
                          return (
                            <tr key={item.id}>
                              <td><strong>{item.label}</strong></td>
                              <td><input type="number" className="oc-num-input" value={rhData[item.id]?.org ?? ''} onChange={(e) => setRhData((p) => ({ ...p, [item.id]: { org: e.target.value, reel: p[item.id]?.reel ?? '' } }))} /></td>
                              <td><input type="number" className="oc-num-input" value={rhData[item.id]?.reel ?? ''} onChange={(e) => setRhData((p) => ({ ...p, [item.id]: { org: p[item.id]?.org ?? '', reel: e.target.value } }))} /></td>
                              <td><span className={`badge ${ec < 0 ? 'danger' : ec > 0 ? 'warn' : 'ok'}`}>{ec > 0 ? `+${ec}` : ec}</span></td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="oc-items-list">
                    {currentSection.items.map((item, i) => {
                      const val = answers[item.id];
                      return (
                        <div className="oc-item-row" key={item.id} style={{ flexDirection: 'column', alignItems: 'stretch', gap: '0.6rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                            <div className="oc-item-text">
                              <span className="oc-idx">{i + 1}.</span>
                              <div>{item.category && <small className="oc-cat">{item.category}</small>}{item.label}</div>
                            </div>
                            <div className="oc-toggle-group">
                              <button className={`oc-btn ${val === 'CONFORME' ? 'ok' : ''}`} onClick={() => setAnswers((p) => ({ ...p, [item.id]: 'CONFORME' }))}><Check size={14} /> Conforme</button>
                              <button className={`oc-btn ${val === 'NON_CONFORME' ? 'no' : ''}`} onClick={() => setAnswers((p) => ({ ...p, [item.id]: 'NON_CONFORME' }))}><X size={14} /> Non conforme</button>
                              <button className={`oc-btn ${val === 'NA' ? 'active' : ''}`} onClick={() => setAnswers((p) => ({ ...p, [item.id]: 'NA' }))}>N/A</button>
                            </div>
                          </div>

                          {item.id === 'g10' && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingLeft: '1.75rem', flexWrap: 'wrap' }}>
                              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#002b5b' }}>Date de passage :</label>
                              <input
                                type="date"
                                value={enactDate}
                                onChange={(e) => setEnactDate(e.target.value)}
                                style={{ padding: '0.35rem 0.6rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                              />
                            </div>
                          )}

                          {item.id === 'g11' && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingLeft: '1.75rem', flexWrap: 'wrap' }}>
                              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#002b5b' }}>PV N° :</label>
                              <input
                                type="text"
                                placeholder="ex: 123/2026"
                                value={gplcPvNum}
                                onChange={(e) => setGplcPvNum(e.target.value)}
                                style={{ padding: '0.35rem 0.6rem', borderRadius: '6px', border: '1px solid #cbd5e1', width: '160px' }}
                              />
                              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#002b5b' }}>Du :</label>
                              <input
                                type="date"
                                value={gplcPvDate}
                                onChange={(e) => setGplcPvDate(e.target.value)}
                                style={{ padding: '0.35rem 0.6rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="oc-comment-box">
                  <label>Observations / Commentaire :</label>
                  <textarea rows={2} value={comments[currentSection.id] || ''} onChange={(e) => setComments((p) => ({ ...p, [currentSection.id]: e.target.value }))} />
                </div>

                <div className="oc-nav-footer no-print">
                  <button className="btn-outline" disabled={activeSecIdx === 0} onClick={() => setActiveSecIdx((i) => i - 1)}><ChevronLeft size={16} /> Précédent</button>
                  <button className="btn-outline" disabled={activeSecIdx === OFFICIAL_CHECKLIST.length - 1} onClick={() => setActiveSecIdx((i) => i + 1)}>Suivant <ChevronRight size={16} /></button>
                </div>
              </div>

              <div className="bottom-action-bar no-print">
                <button className="btn-outline" onClick={() => finalizeInspection('BROUILLON')}><Save size={16} /> Enregistrer brouillon</button>
                <button className="btn-primary" onClick={() => finalizeInspection('FINALISEE')}><CheckCircle2 size={16} /> Finaliser & Envoyer</button>
                <button className="btn-gold" onClick={() => window.print()}><Download size={16} /> Générer PDF</button>
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="panel">
              <div className="panel-header">
                <h3>Gestion des Produits — Synthèse Physique / Comptable / Coulage</h3>
                {(role === 'ADMINISTRATIF' || role === 'CHEF_COMMERCIAL') && (
                  <button className="btn-gold" onClick={() => setActiveTab('inspections')}>
                    <PlusCircle size={15} /> Saisir une inspection
                  </button>
                )}
              </div>
              <div className="table-responsive">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th><th>Station</th><th>Produit</th><th>Qté Physique</th><th>Qté Comptable</th><th>Écart</th><th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allowedAnomalies.filter((a) => a.product).map((a) => (
                      <tr key={a.id}>
                        <td>{a.date}</td>
                        <td><strong>{a.stationCode}</strong> - {a.stationName}</td>
                        <td><strong>{a.product}</strong></td>
                        <td>{a.qtePhysique}</td>
                        <td>{a.qteComptable}</td>
                        <td><strong>{a.ecart}</strong></td>
                        <td><span className={`badge ${a.type === 'COULAGE' ? 'danger' : 'warn'}`}>{a.type}</span></td>
                      </tr>
                    ))}
                    {allowedAnomalies.filter((a) => a.product).length === 0 && (
                      <tr><td colSpan={7} style={{ textAlign: 'center', color: '#64748b' }}>Aucun écart de stock enregistré sur votre périmètre.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'anomalies' && (
            <div className="panel">
              <div className="panel-header"><h3>Anomalies & Coulages (Historique permanent)</h3></div>
              <div className="table-responsive">
                <table>
                  <thead><tr><th>Date</th><th>Station</th><th>Type</th><th>Produit</th><th>Phys / Compt</th><th>Écart</th><th>Statut</th></tr></thead>
                  <tbody>
                    {allowedAnomalies.map((a) => (
                      <tr key={a.id}>
                        <td>{a.date}</td>
                        <td><strong>{a.stationCode}</strong> - {a.stationName}</td>
                        <td><span className={`badge ${a.type === 'COULAGE' ? 'danger' : 'warn'}`}>{a.type}</span></td>
                        <td>{a.product || '-'}</td>
                        <td>{a.qtePhysique ?? '-'} / {a.qteComptable ?? '-'}</td>
                        <td><strong>{a.ecart ?? '-'}</strong></td>
                        <td><span className="badge">{a.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'signalements' && (
            <div className="panel">
              <div className="panel-header"><h3>Signalements & Réclamations</h3></div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
                <select value={sigType} onChange={(e) => setSigType(e.target.value)}>
                  <option value="TECHNIQUE">Problème technique</option>
                  <option value="ELECTRIQUE">Problème électrique</option>
                  <option value="STOCK">Problème de stock</option>
                  <option value="SECURITE">Problème de sécurité</option>
                  <option value="EQUIPEMENT">Problème d’équipement</option>
                  <option value="PROPRETE">Problème de propreté</option>
                  <option value="AUTRE">Autre</option>
                </select>
                <input placeholder="Localisation précise" value={sigLoc} onChange={(e) => setSigLoc(e.target.value)} style={{ padding: '0.5rem', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                <select value={sigPriority} onChange={(e) => setSigPriority(e.target.value as any)}>
                  <option value="BASSE">Basse</option>
                  <option value="MOYENNE">Moyenne</option>
                  <option value="HAUTE">Haute</option>
                  <option value="URGENTE">Urgente</option>
                </select>
              </div>
              <textarea placeholder="Description détaillée..." rows={2} value={sigDesc} onChange={(e) => setSigDesc(e.target.value)} style={{ width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid #cbd5e1', marginBottom: '0.75rem' }} />
              <button
                className="btn-primary"
                onClick={() => {
                  if (!sigDesc) return;
                  const st = allowedStations[0] || stations[0];
                  setSignalements((p) => [
                    { id: Date.now(), date: new Date().toISOString().split('T')[0], stationCode: st.code, stationName: st.name, type: sigType, location: sigLoc, description: sigDesc, priority: sigPriority, status: 'NOUVELLE' },
                    ...p,
                  ]);
                  logAction('NOUVEAU_SIGNALEMENT', `${st.code} — ${sigType}: ${sigDesc}`);
                  setSigLoc(''); setSigDesc('');
                }}
              >
                <Camera size={16} /> Envoyer le signalement
              </button>
              <div className="table-responsive" style={{ marginTop: '1.25rem' }}>
                <table>
                  <thead><tr><th>Date</th><th>Station</th><th>Type</th><th>Description</th><th>Priorité</th><th>Statut</th></tr></thead>
                  <tbody>
                    {allowedSignalements.map((s) => (
                      <tr key={s.id}>
                        <td>{s.date}</td><td>{s.stationCode}</td><td>{s.type}</td><td>{s.description}</td>
                        <td><span className={`badge ${s.priority === 'URGENTE' ? 'danger' : 'warn'}`}>{s.priority}</span></td>
                        <td><span className="badge">{s.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'interventions' && (
            <div className="panel">
              <div className="panel-header">
                <h3>Maintenance & Interventions Techniques</h3>
              </div>
              {(role === 'ADMINISTRATIF' || role === 'CHEF_SECTEUR') && (
                <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '10px', border: '1px solid #cbd5e1', marginBottom: '1.5rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
                    <div className="form-group">
                      <label>Station</label>
                      <select value={intStationCode} onChange={(e) => setIntStationCode(e.target.value)}>
                        {allowedStations.map((s) => <option key={s.id} value={s.code}>{s.code} — {s.name}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Équipement défectueux</label>
                      <input type="text" placeholder="ex: Volucompteur N°2" value={intEquipment} onChange={(e) => setIntEquipment(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Responsable affecté</label>
                      <input type="text" placeholder="Nom du technicien" value={intResponsible} onChange={(e) => setIntResponsible(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Coût (DA)</label>
                      <input type="number" placeholder="0" value={intCost} onChange={(e) => setIntCost(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Date début</label>
                      <input type="date" value={intStartDate} onChange={(e) => setIntStartDate(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Date fin prévue</label>
                      <input type="date" value={intEndDate} onChange={(e) => setIntEndDate(e.target.value)} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Description technique</label>
                    <textarea rows={2} value={intDesc} onChange={(e) => setIntDesc(e.target.value)} />
                  </div>
                  <button
                    className="btn-primary"
                    onClick={() => {
                      if (!intEquipment) return;
                      const st = allowedStations.find((s) => s.code === intStationCode) || allowedStations[0];
                      setInterventions((p) => [
                        {
                          id: Date.now(),
                          stationCode: st.code,
                          stationName: st.name,
                          equipment: intEquipment,
                          description: intDesc,
                          responsible: intResponsible || 'Équipe Maintenance',
                          startDate: intStartDate,
                          endDate: intEndDate || '-',
                          cost: Number(intCost || 0),
                          status: 'PLANIFIEE',
                        },
                        ...p,
                      ]);
                      logAction('NOUVELLE_INTERVENTION', `${st.code} — ${intEquipment}`);
                      setIntEquipment(''); setIntDesc(''); setIntResponsible(''); setIntCost('');
                    }}
                  >
                    <PlusCircle size={15} /> Planifier l’intervention
                  </button>
                </div>
              )}

              <div className="table-responsive">
                <table>
                  <thead>
                    <tr><th>Station</th><th>Équipement</th><th>Responsable</th><th>Dates</th><th>Coût (DA)</th><th>Statut</th></tr>
                  </thead>
                  <tbody>
                    {allowedInterventions.map((it) => (
                      <tr key={it.id}>
                        <td><strong>{it.stationCode}</strong> - {it.stationName}</td>
                        <td><strong>{it.equipment}</strong><div style={{ fontSize: '0.8rem', color: '#64748b' }}>{it.description}</div></td>
                        <td>{it.responsible}</td>
                        <td>{it.startDate} → {it.endDate}</td>
                        <td>{it.cost.toLocaleString('fr-FR')} DA</td>
                        <td>
                          <select
                            value={it.status}
                            onChange={(e) =>
                              setInterventions((p) => p.map((x) => (x.id === it.id ? { ...x, status: e.target.value as any } : x)))
                            }
                            style={{ padding: '0.3rem', borderRadius: '6px' }}
                          >
                            <option value="PLANIFIEE">Planifiée</option>
                            <option value="EN_COURS">En cours</option>
                            <option value="TERMINEE">Terminée</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'stats' && (role === 'ADMINISTRATIF' || role === 'CHEF_SECTEUR') && (
            <div className="panel">
              <div className="panel-header">
                <h3>Statistiques & Comparaison des Stations</h3>
              </div>
              <div style={{ width: '100%', height: 320 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stationChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="code" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Line type="monotone" dataKey="score" stroke="#002b5b" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {(activeTab === 'archives' || activeTab === 'reports') && (
            <div className="panel">
              <div className="panel-header"><h3>Archives & Rapports PDF ({allowedReports.length})</h3></div>
              <div className="table-responsive">
                <table>
                  <thead><tr><th>Date</th><th>Station</th><th>Inspecteur</th><th>Statut</th><th>Moyenne</th><th>Actions</th></tr></thead>
                  <tbody>
                    {allowedReports.map((r) => (
                      <tr key={r.id}>
                        <td>{r.date}</td>
                        <td><strong>{r.stationCode}</strong> - {r.stationName}</td>
                        <td>{r.inspectorName}</td>
                        <td>
                          <span className={`badge ${r.status === 'VALIDEE' ? 'ok' : r.status === 'FINALISEE' ? 'warn' : ''}`}>
                            {r.status}
                          </span>
                        </td>
                        <td><span className={`badge ${r.globalScore >= 80 ? 'ok' : r.globalScore >= 50 ? 'warn' : 'danger'}`}>{r.globalScore}%</span></td>
                        <td style={{ display: 'flex', gap: '0.4rem' }}>
                          {role === 'ADMINISTRATIF' && r.status === 'FINALISEE' && (
                            <button className="btn-primary" style={{ padding: '0.35rem 0.65rem' }} onClick={() => handleValidateReport(r.id)}>
                              <Check size={14} /> Valider
                            </button>
                          )}
                          <button className="btn-gold" style={{ padding: '0.35rem 0.7rem' }} onClick={() => window.print()}>
                            <Printer size={14} /> PDF
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="panel">
              <div className="panel-header">
                <h3>Notifications ({notifications.length})</h3>
                <button className="btn-outline" onClick={() => setNotifications((p) => p.map((n) => ({ ...n, isRead: true })))}>Tout marquer comme lu</button>
              </div>
              {notifications.map((n) => (
                <div key={n.id} style={{ padding: '0.9rem', borderBottom: '1px solid #e2e8f0', background: n.isRead ? 'white' : '#eff6ff' }}>
                  <strong>{n.title}</strong> — <small>{n.date}</small>
                  <div>{n.message}</div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'users' && role === 'ADMINISTRATIF' && (
            <div className="panel">
              <div className="panel-header"><h3>Gestion des Utilisateurs & Accès (4 Rôles)</h3></div>
              <div className="table-responsive">
                <table>
                  <thead><tr><th>Matricule</th><th>Nom</th><th>Email</th><th>Accès / Rôle (Modifiable)</th><th>Périmètre</th><th>Statut</th></tr></thead>
                  <tbody>
                    {usersList.map((u) => (
                      <tr key={u.id}>
                        <td><strong>{u.matricule}</strong></td>
                        <td>{u.name}</td>
                        <td>{u.email}</td>
                        <td>
                          <select
                            value={u.role}
                            onChange={(e) => handleChangeRole(u.id, e.target.value as RoleType)}
                            style={{ padding: '0.35rem 0.6rem', borderRadius: '6px', border: '1px solid #cbd5e1', fontWeight: 700 }}
                          >
                            <option value="ADMINISTRATIF">Administratif</option>
                            <option value="CHEF_SECTEUR">Chef Secteur</option>
                            <option value="CHEF_COMMERCIAL">Chef Commercial</option>
                            <option value="CHEF_STATION">Chef Station</option>
                          </select>
                        </td>
                        <td>{u.stationCode || u.sector || 'Global'}</td>
                        <td><span className={`badge ${u.isActive ? 'ok' : 'danger'}`}>{u.isActive ? 'Actif' : 'Désactivé'}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'settings' && role === 'ADMINISTRATIF' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="panel">
                <div className="panel-header">
                  <h3>Paramètres de la Plateforme</h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '540px' }}>
                  <div className="form-group">
                    <label>Langue par défaut</label>
                    <select value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
                      <option value="fr">Français</option>
                      <option value="ar">العربية</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Sauvegarde / Exportation JSON locale</label>
                    <button
                      className="btn-gold"
                      onClick={() => {
                        const backup = { stations, reports, anomalies, signalements, interventions, usersList, auditLogs };
                        const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `my-naftal-backup-${new Date().toISOString().split('T')[0]}.json`;
                        a.click();
                      }}
                    >
                      <Download size={16} /> Télécharger une sauvegarde complète
                    </button>
                  </div>
                </div>
              </div>

              <div className="panel">
                <div className="panel-header">
                  <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <History size={18} /> Historique des Activités & Traçabilité ({auditLogs.length})
                  </h3>
                </div>
                <div className="table-responsive">
                  <table>
                    <thead>
                      <tr><th>Date / Heure</th><th>Utilisateur</th><th>Rôle</th><th>Action</th><th>Détails</th></tr>
                    </thead>
                    <tbody>
                      {auditLogs.map((log) => (
                        <tr key={log.id}>
                          <td>{log.date}</td>
                          <td><strong>{log.user}</strong></td>
                          <td><span className="badge">{log.role}</span></td>
                          <td><strong>{log.action}</strong></td>
                          <td>{log.details}</td>
                        </tr>
                      ))}
                      {auditLogs.length === 0 && (
                        <tr><td colSpan={5} style={{ textAlign: 'center', color: '#64748b' }}>Aucune activité enregistrée pour le moment.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;