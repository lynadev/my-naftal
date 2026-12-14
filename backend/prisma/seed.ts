import { PrismaClient, RoleName, ChecklistResponseType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const roles = [
    { name: RoleName.ADMINISTRATEUR, description: 'Administrateur général de la plateforme' },
    { name: RoleName.CHEF_COMMERCIAL, description: 'Responsable des inspections et contrôles' },
    { name: RoleName.AGENT_STATION, description: 'Agent de signalement au niveau de la station' },
    { name: RoleName.CHEF_EQUIPEMENT, description: 'Responsable des interventions techniques' },
  ];

  for (const r of roles) {
    await prisma.role.upsert({ where: { name: r.name }, update: {}, create: r });
  }

  const departments = [
    'Équipements',
    'Installations',
    'Sécurité (HSE)',
    'Électricité',
    'Infrastructures',
    'Informatique / Mahata Tech',
  ];
  for (const name of departments) {
    await prisma.department.upsert({ where: { name }, update: {}, create: { name } });
  }

  // الولايات الـ 58 مع البلديات والدوائر ومحاور الطرق الوطنية والطريق السيار
  const wilayasData = [
    { code: '01', name: 'Adrar', towns: ['Adrar Centre', 'Reggane', 'Aoulef', 'Tsabit', 'Fenoughil', 'Zaouiet Kounta', 'Timokten', 'Tit', 'Bouda', 'In Zghmir'] },
    { code: '02', name: 'Chlef', towns: ['Chlef Centre', 'Ténès', 'Oued Fodda (Autoroute)', 'El Karimia', 'Boukadir', 'Chettia', 'Ouled Fares', 'Beni Haoua', 'Taougrite', 'Sobha', 'Oued Sly', 'Abou El Hassan'] },
    { code: '03', name: 'Laghouat', towns: ['Laghouat Centre', 'Aflou', 'Hassi R’Mel', 'Ksar El Hirane', 'Ain Madhi', 'Bellil', 'Sidi Makhlouf', 'Gueltat Sidi Saad', 'Brida', 'El Ghicha'] },
    { code: '04', name: 'Oum El Bouaghi', towns: ['Oum El Bouaghi Centre', 'Aïn Beïda', 'Aïn M’lila', 'Meskiana', 'Sigus', 'Aïn Fakroun', 'Ksar Sbahi', 'Fkirina', 'Souk Naamane', 'Aïn Kercha'] },
    { code: '05', name: 'Batna', towns: ['Batna Centre', 'Barika', 'Merouana', 'Arris', 'N’Gaous', 'Aïn Touta', 'Tazoult', 'El Madher', 'Seriana', 'Chemora', 'Fesdis', 'Ras El Aioun', 'Timgad'] },
    { code: '06', name: 'Béjaïa', towns: ['Béjaïa Centre', 'Akbou', 'El Kseur', 'Tichy', 'Sidi Aïch', 'Kherrata', 'Souk El Ténine', 'Amizour', 'Tazmalt', 'Seddouk', 'Aokas', 'Oued Ghir', 'Adekar'] },
    { code: '07', name: 'Biskra', towns: ['Biskra Centre', 'Tolga', 'Sidi Okba', 'El Kantara', 'Zeribet El Oued', 'Ourlal', 'Foughala', 'M’Chouneche', 'Djemorah', 'El Outaya'] },
    { code: '08', name: 'Béchar', towns: ['Béchar Centre', 'Abadla', 'Taghit', 'Kenadsa', 'Beni Ounif', 'Lahmar', 'Meridja', 'Boukais'] },
    { code: '09', name: 'Blida', towns: ['Blida Centre', 'Boufarik (Autoroute)', 'Ouled Yaïch', 'El Affroun', 'Mouzaïa', 'Larbaâ', 'Meftah', 'Beni Mered', 'Bouinan', 'Chiffa', 'Oued El Alleug', 'Soumaâ'] },
    { code: '10', name: 'Bouira', towns: ['Bouira Centre', 'Lakhdaria (Relais Autoroute)', 'Sour El Ghozlane', 'M’Chedallah', 'Aïn Bessem', 'Kadiria', 'Bechloul', 'Haizer', 'El Hachimia', 'Bordj Okhriss', 'Bir Ghbalou'] },
    { code: '11', name: 'Tamanrasset', towns: ['Tamanrasset Centre', 'In Amguel', 'Abalessa', 'Tazrouk', 'Outoul', 'Idles'] },
    { code: '12', name: 'Tébessa', towns: ['Tébessa Centre', 'Bir El Ater', 'Cheria', 'El Aouinet', 'Ouenza', 'Morsott', 'Negrine', 'El Kouif', 'Bekkaria', 'Hammamet'] },
    { code: '13', name: 'Tlemcen', towns: ['Tlemcen Centre', 'Maghnia (Autoroute)', 'Ghazaouet', 'Remchi', 'Sebdou', 'Mansourah', 'Hennaya', 'Chetouane', 'Nedroma', 'Bab El Assa', 'Ouled Mimoun', 'Bensekrane'] },
    { code: '14', name: 'Tiaret', towns: ['Tiaret Centre', 'Frenda', 'Sougueur', 'Ksar Chellala', 'Mahdia', 'Aïn Deheb', 'Rahouia', 'Medroussa', 'Meghila', 'Dahmouni', 'Oued Lilli'] },
    { code: '15', name: 'Tizi Ouzou', towns: ['Tizi Ouzou Centre', 'Azazga', 'Draâ Ben Khedda', 'Tigzirt', 'Larbaâ Nath Irathen', 'Boghni', 'Draâ El Mizan', 'Fréha', 'Azeffoun', 'Ouaguenoun', 'Mekla', 'Ain El Hammam', 'Tizi Gheniff'] },
    { code: '16', name: 'Alger', towns: ['Alger Centre (Didouche)', 'Bab Ezzouar', 'Chéraga (Siège)', 'El Harrach', 'Hydra', 'Zéralda', 'Rouïba', 'Dar El Beïda', 'Birkhadem', 'Draria', 'Baraki', 'Kouba', 'Hussein Dey', 'Aïn Benian', 'Réghaïa', 'Sidi Abdellah', 'Staoueli', 'Birtouta', 'Les Eucalyptus', 'Bordj El Kiffan'] },
    { code: '17', name: 'Djelfa', towns: ['Djelfa Centre', 'Aïn Oussera', 'Messaad', 'Hassi Bahbah', 'Charef', 'Dar Chioukh', 'Birine', 'Had Sahary', 'Faidh El Botma', 'Sidi Ladjel'] },
    { code: '18', name: 'Jijel', towns: ['Jijel Centre', 'El Milia', 'Taher', 'Chekfa', 'Ziama Mansouriah', 'El Aouana', 'Settara', 'Texenna', 'Emir Abdelkader'] },
    { code: '19', name: 'Sétif', towns: ['Sétif Centre', 'El Eulma (Autoroute)', 'Aïn Oulmene', 'Bougaâ', 'Aïn Arnat', 'Salah Bey', 'Beni Aziz', 'Amoucha', 'Guenzet', 'Hammam Guergour', 'Babor', 'Bir El Arch', 'Guidjel'] },
    { code: '20', name: 'Saïda', towns: ['Saïda Centre', 'Aïn El Hadjar', 'Youb', 'Sidi Boubekeur', 'El Hassasna', 'Ouled Brahim'] },
    { code: '21', name: 'Skikda', towns: ['Skikda Centre', 'Azzaba (Autoroute)', 'Collo', 'El Harrouch', 'Tamalous', 'Ramdane Djamel', 'Ben Azzouz', 'Sidi Mezghiche', 'Oum Toub'] },
    { code: '22', name: 'Sidi Bel Abbès', towns: ['Sidi Bel Abbès Centre', 'Telagh', 'Ben Badis', 'Sfisef', 'Ras El Ma', 'Moulay Slissen', 'Tenira', 'Tessala', 'Mostefa Ben Brahim', 'Ain El Berd'] },
    { code: '23', name: 'Annaba', towns: ['Annaba Centre', 'El Bouni', 'El Hadjar', 'Berrahal', 'Seraïdi', 'Chetaïbi', 'Aïn Berda', 'Oued El Aneb'] },
    { code: '24', name: 'Guelma', towns: ['Guelma Centre', 'Oued Zenati', 'Bouchegouf', 'Héliopolis', 'Hammam Debagh', 'Guelaat Bou Sbaa', 'Aïn Makhlouf'] },
    { code: '25', name: 'Constantine', towns: ['Constantine Centre', 'El Khroub', 'Aïn Smara (Autoroute)', 'Hamma Bouziane', 'Didouche Mourad', 'Zighoud Youcef', 'Ali Mendjeli', 'Ibn Ziad', 'Aïn Abid'] },
    { code: '26', name: 'Médéa', towns: ['Médéa Centre', 'Berrouaghia', 'Ksar El Boukhari', 'Tablat', 'Beni Slimane', 'Chahbounia', 'Ouzera', 'El Omaria', 'Seghouane', 'Aziz'] },
    { code: '27', name: 'Mostaganem', towns: ['Mostaganem Centre', 'Aïn Tédelès', 'Sidi Ali', 'Mazagran', 'Hassi Mameche', 'Mesra', 'Bouguirat', 'Kheir Eddine', 'Achacha'] },
    { code: '28', name: 'M’Sila', towns: ['M’Sila Centre', 'Bou Saâda', 'Sidi Aïssa', 'Aïn El Melh', 'Magra', 'Hammam Dhalaa', 'Ouled Derradj', 'Chellal', 'Ben Srour', 'Khoubana'] },
    { code: '29', name: 'Mascara', towns: ['Mascara Centre', 'Sig (Autoroute)', 'Mohammadia', 'Tighennif', 'Ghriss', 'Bou Hanifia', 'Oued El Abtal', 'Hachem', 'Zahana'] },
    { code: '30', name: 'Ouargla', towns: ['Ouargla Centre', 'Hassi Messaoud (Zone Ind.)', 'Hassi Messaoud (Irara)', 'Rouissat', 'Sidi Khouiled', 'N’Goussa', 'Aïn Beida', 'El Borma'] },
    { code: '31', name: 'Oran', towns: ['Oran Centre', 'Bir El Djir', 'Es Sénia', 'Arzew', 'Aïn El Turk', 'Gdyel', 'Oued Tlelat (Autoroute)', 'Bethioua', 'Sidi Chami', 'Mers El Kébir', 'Bousfer', 'Boutlélis', 'El Kerma'] },
    { code: '32', name: 'El Bayadh', towns: ['El Bayadh Centre', 'Bougtob', 'El Abiodh Sidi Cheikh', 'Brezina', 'Rogassa', 'Chellala', 'Boussemghoun'] },
    { code: '33', name: 'Illizi', towns: ['Illizi Centre', 'In Amenas', 'Bordj Omar Driss', 'Debdeb'] },
    { code: '34', name: 'Bordj Bou Arréridj', towns: ['BBA Centre', 'Ras El Oued', 'El Achir (Autoroute)', 'Bordj Ghedir', 'Mansourah', 'Medjana', 'Bir Kasdali', 'Bordj Zemoura', 'Djaafra'] },
    { code: '35', name: 'Boumerdès', towns: ['Boumerdès Centre', 'Bordj Menaïel', 'Corso', 'Boudouaou', 'Khemis El Khechna', 'Dellys', 'Thénia', 'Naciria', 'Isser', 'Tidjelabine', 'Zemmouri', 'Si Mustapha', 'Baghlia', 'Ouled Moussa', 'Hammadi'] },
    { code: '36', name: 'El Tarf', towns: ['El Tarf Centre', 'El Kala', 'Ben Mehidi', 'Dréan', 'Besbes', 'Bouhadjar', 'Bouteldja', 'El Aioun'] },
    { code: '37', name: 'Tindouf', towns: ['Tindouf Centre', 'Oum El Assel', 'Gara Djebilet'] },
    { code: '38', name: 'Tissemsilt', towns: ['Tissemsilt Centre', 'Theniet El Had', 'Bordj Bou Naama', 'Lardjem', 'Khemisti', 'Lazharia'] },
    { code: '39', name: 'El Oued', towns: ['El Oued Centre', 'Guemar', 'Robbah', 'Debila', 'Reguiba', 'Magrane', 'Bayadha', 'Hassi Khalifa', 'Taleb Larbi'] },
    { code: '40', name: 'Khenchela', towns: ['Khenchela Centre', 'Kais', 'Chechar', 'El Hamma', 'Babar', 'Ouled Rechache', 'Bouhmama'] },
    { code: '41', name: 'Souk Ahras', towns: ['Souk Ahras Centre', 'Sedrata', 'M’Daourouch', 'Taoura', 'Mechroha', 'Haddada', 'Ouled Driss'] },
    { code: '42', name: 'Tipaza', towns: ['Tipaza Centre', 'Koléa', 'Cherchell', 'Hadjout', 'Bou Ismaïl', 'Fouka', 'Damous', 'Gouraya', 'Sidi Amar', 'Ahmer El Aïn', 'Douaouda'] },
    { code: '43', name: 'Mila', towns: ['Mila Centre', 'Chelghoum Laïd (Autoroute)', 'Ferdjioua', 'Grarem Gouga', 'Tadjenanet', 'Oued Athmania', 'Teleghma', 'Rouached', 'Bouhatem'] },
    { code: '44', name: 'Aïn Defla', towns: ['Aïn Defla Centre', 'Khemis Miliana', 'El Attaf', 'Miliana', 'Djendel', 'Boumedfaa (Autoroute)', 'Rouina', 'El Abadia', 'Hammam Righa'] },
    { code: '45', name: 'Naâma', towns: ['Naâma Centre', 'Mécheria', 'Aïn Sefra', 'Asla', 'Sfissifa', 'Moghrar'] },
    { code: '46', name: 'Aïn Témouchent', towns: ['Aïn Témouchent Centre', 'Beni Saf', 'Hammam Bou Hadjar', 'El Amria', 'El Malah', 'Oulhaça', 'Terga'] },
    { code: '47', name: 'Ghardaïa', towns: ['Ghardaïa Centre', 'Metlili', 'Berriane', 'El Guerrara', 'Zelfana', 'Bounoura', 'Daya Ben Dahoua'] },
    { code: '48', name: 'Relizane', towns: ['Relizane Centre', 'Oued Rhiou', 'Mazouna', 'Yellel (Autoroute)', 'Sidi M’Hamed Ben Ali', 'Djidiouia', 'Zemmora', 'Ammi Moussa'] },
    { code: '49', name: 'Timimoun', towns: ['Timimoun Centre', 'Charouine', 'Aougrout', 'Tinerkouk'] },
    { code: '50', name: 'Bordj Badji Mokhtar', towns: ['Bordj Badji Mokhtar Centre', 'Timiaouine'] },
    { code: '51', name: 'Ouled Djellal', towns: ['Ouled Djellal Centre', 'Sidi Khaled', 'Doucen'] },
    { code: '52', name: 'Béni Abbès', towns: ['Béni Abbès Centre', 'Kerzaz', 'El Ouata', 'Igli'] },
    { code: '53', name: 'In Salah', towns: ['In Salah Centre', 'In Ghar', 'Foggaret Ezzaouia'] },
    { code: '54', name: 'In Guezzam', towns: ['In Guezzam Centre', 'Tin Zaouatine'] },
    { code: '55', name: 'Touggourt', towns: ['Touggourt Centre', 'Temacine', 'Mégarine', 'Taibet', 'El Hadjira'] },
    { code: '56', name: 'Djanet', towns: ['Djanet Centre', 'Bordj El Haouas'] },
    { code: '57', name: 'El M’Ghair', towns: ['El M’Ghair Centre', 'Djamaa', 'Still', 'Sidi Amrane'] },
    { code: '58', name: 'El Meniaa', towns: ['El Meniaa Centre', 'Hassi Gara', 'Hassi Fehal'] },
  ];

  // نقاط البيع الفرعية في كل مدينة (Nord, Sud, Est, Ouest) لتغطية الـ ~2,200 محطة عبر الوطن
  const subBranches = ['Principale (RN)', 'Périphérie Nord', 'Périphérie Sud', 'Zone Industrielle / Rocade'];

  const stationsPayload: any[] = [];

  for (const w of wilayasData) {
    let stationCounter = 1;
    for (let tIdx = 0; tIdx < w.towns.length; tIdx++) {
      const town = w.towns[tIdx];
      // المدن الكبرى تحتوي على عدة محطات، والبلديات الأصغر على محطتين إلى 3
      const branchesCount = tIdx < 3 ? 4 : 3;

      for (let b = 0; b < branchesCount; b++) {
        const isDirect = stationCounter <= 8; // ~380 محطة تسيير مباشر GD
        const prefix = isDirect ? 'GD' : 'GL';
        const seq = String(stationCounter).padStart(2, '0');
        const code = `${prefix}-${w.code}${seq}`;
        const branchLabel = b === 0 ? '' : ` - ${subBranches[b]}`;

        stationsPayload.push({
          code,
          name: `Station Service NAFTAL ${town}${branchLabel}`,
          wilaya: `${w.code} - ${w.name}`,
          address: `${subBranches[b]}, ${town}, Wilaya de ${w.name}`,
          phone: `0${(Number(w.code) % 28) + 21} ${String((stationCounter % 89) + 10)} ${String((tIdx % 89) + 10)} ${String((b % 89) + 10)}`,
        });
        stationCounter++;
      }
    }
  }

  // إدخال جميع المحطات دفعة واحدة بسرعة فائقة
  await prisma.station.createMany({
    data: stationsPayload,
    skipDuplicates: true,
  });

  const defaultStation = await prisma.station.findFirst({ where: { wilaya: { startsWith: '35' } } });

  const passwordHash = await bcrypt.hash('Naftal@2026', 10);
  const adminRole = await prisma.role.findUnique({ where: { name: RoleName.ADMINISTRATEUR } });
  const chefCommRole = await prisma.role.findUnique({ where: { name: RoleName.CHEF_COMMERCIAL } });
  const agentRole = await prisma.role.findUnique({ where: { name: RoleName.AGENT_STATION } });
  const chefEquipRole = await prisma.role.findUnique({ where: { name: RoleName.CHEF_EQUIPEMENT } });

  await prisma.user.upsert({
    where: { email: 'admin@naftal.dz' },
    update: {},
    create: { matricule: 'ADM-001', firstName: 'Karim', lastName: 'Benali', email: 'admin@naftal.dz', passwordHash, roleId: adminRole!.id },
  });

  await prisma.user.upsert({
    where: { email: 'commercial@naftal.dz' },
    update: {},
    create: { matricule: 'COM-001', firstName: 'Sofiane', lastName: 'Mansouri', email: 'commercial@naftal.dz', passwordHash, roleId: chefCommRole!.id },
  });

  await prisma.user.upsert({
    where: { email: 'agent@naftal.dz' },
    update: {},
    create: { matricule: 'AGT-001', firstName: 'Amine', lastName: 'Khelifi', email: 'agent@naftal.dz', passwordHash, roleId: agentRole!.id, stationId: defaultStation?.id },
  });

  await prisma.user.upsert({
    where: { email: 'equipement@naftal.dz' },
    update: {},
    create: { matricule: 'EQP-001', firstName: 'Rachid', lastName: 'Ziani', email: 'equipement@naftal.dz', passwordHash, roleId: chefEquipRole!.id },
  });

  const checklistItems = [
    { sectionCode: '01', sectionTitle: 'PROPRETÉ & ASPECT GÉNÉRAL', label: 'Aires et îlots de distribution : propreté, absence de déchets et de déversements', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 1 },
    { sectionCode: '01', sectionTitle: 'PROPRETÉ & ASPECT GÉNÉRAL', label: 'Pistes : propreté, sécurité et absence de glissance', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 2 },
    { sectionCode: '01', sectionTitle: 'PROPRETÉ & ASPECT GÉNÉRAL', label: 'Poubelles : présence, état et vidange régulière', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 3 },
    { sectionCode: '01', sectionTitle: 'PROPRETÉ & ASPECT GÉNÉRAL', label: 'Sanitaires clients : propreté et fonctionnement', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 4 },
    { sectionCode: '01', sectionTitle: 'PROPRETÉ & ASPECT GÉNÉRAL', label: 'Façade, enseigne et image générale de la station', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 5 },
    { sectionCode: '02', sectionTitle: 'ÉQUIPEMENTS & INSTALLATIONS', label: 'Fonctionnement des volucompteurs', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 6 },
    { sectionCode: '02', sectionTitle: 'ÉQUIPEMENTS & INSTALLATIONS', label: 'État général des volucompteurs', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 7 },
    { sectionCode: '02', sectionTitle: 'ÉQUIPEMENTS & INSTALLATIONS', label: 'État général des équipements annexes', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 8 },
    { sectionCode: '02', sectionTitle: 'ÉQUIPEMENTS & INSTALLATIONS', label: 'Affichage des prix', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 9 },
    { sectionCode: '02', sectionTitle: 'ÉQUIPEMENTS & INSTALLATIONS', label: 'Éclairage des zones clients et des aires de travail', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 10 },
    { sectionCode: '02', sectionTitle: 'ÉQUIPEMENTS & INSTALLATIONS', label: 'Signalisation interne', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 11 },
    { sectionCode: '02', sectionTitle: 'ÉQUIPEMENTS & INSTALLATIONS', label: 'État général des couleurs conventionnelles des produits', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 12 },
    { sectionCode: '03', sectionTitle: 'HSE – HYGIÈNE, SÉCURITÉ ET ENVIRONNEMENT', label: 'Présence des extincteurs et bacs à sable', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 13 },
    { sectionCode: '03', sectionTitle: 'HSE – HYGIÈNE, SÉCURITÉ ET ENVIRONNEMENT', label: 'Accessibilité et état des extincteurs', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 14 },
    { sectionCode: '03', sectionTitle: 'HSE – HYGIÈNE, SÉCURITÉ ET ENVIRONNEMENT', label: 'Affichage des consignes de sécurité et pictogrammes', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 15 },
    { sectionCode: '03', sectionTitle: 'HSE – HYGIÈNE, SÉCURITÉ ET ENVIRONNEMENT', label: 'Absence de situations dangereuses visibles', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 16 },
    { sectionCode: '03', sectionTitle: 'HSE – HYGIÈNE, SÉCURITÉ ET ENVIRONNEMENT', label: 'Circulation sécurisée des clients, véhicules et personnel', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 17 },
    { sectionCode: '03', sectionTitle: 'HSE – HYGIÈNE, SÉCURITÉ ET ENVIRONNEMENT', label: "Existence de l'autorisation d'exploitation", responseType: ChecklistResponseType.DISPONIBLE_NON_DISPONIBLE, orderIndex: 18 },
    { sectionCode: '04', sectionTitle: 'ACCUEIL & RELATION CLIENT', label: 'Accueil du client : politesse et courtoisie', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 19 },
    { sectionCode: '04', sectionTitle: 'ACCUEIL & RELATION CLIENT', label: 'Disponibilité du personnel', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 20 },
    { sectionCode: '04', sectionTitle: 'ACCUEIL & RELATION CLIENT', label: 'Attitude et langage du personnel', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 21 },
    { sectionCode: '04', sectionTitle: 'ACCUEIL & RELATION CLIENT', label: 'Gestion des situations difficiles', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 22 },
    { sectionCode: '04', sectionTitle: 'ACCUEIL & RELATION CLIENT', label: "Temps d'attente global", responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 23 },
    { sectionCode: '05', sectionTitle: 'PERSONNEL & ORGANISATION', label: 'Tenue de travail conforme', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 24 },
    { sectionCode: '05', sectionTitle: 'PERSONNEL & ORGANISATION', label: 'Présentation générale du personnel', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 25 },
    { sectionCode: '05', sectionTitle: 'PERSONNEL & ORGANISATION', label: 'Respect des consignes et procédures', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 26 },
    { sectionCode: '05', sectionTitle: 'PERSONNEL & ORGANISATION', label: 'Système de gestion Mahata Tech', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 27 },
    { sectionCode: '05', sectionTitle: 'PERSONNEL & ORGANISATION', label: 'Saisie des inventaires réels par jour', responseType: ChecklistResponseType.REALISEE_NON_REALISEE, orderIndex: 28 },
    { sectionCode: '05', sectionTitle: 'PERSONNEL & ORGANISATION', label: 'Versement', responseType: ChecklistResponseType.REALISEE_NON_REALISEE, orderIndex: 29 },
    { sectionCode: '05', sectionTitle: 'PERSONNEL & ORGANISATION', label: 'Naftal Khadamat : actualisation', responseType: ChecklistResponseType.ACTUALISEE_NON_ACTUALISEE, orderIndex: 30 },
    { sectionCode: '05', sectionTitle: 'PERSONNEL & ORGANISATION', label: 'Organisation du poste de travail', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 31 },
    { sectionCode: '05', sectionTitle: 'PERSONNEL & ORGANISATION', label: 'Comportement professionnel', responseType: ChecklistResponseType.CONFORME_AMELIORER_URGENCE, orderIndex: 32 },
    { sectionCode: '05', sectionTitle: 'PERSONNEL & ORGANISATION', label: 'Disponibilité des gammes de produits', responseType: ChecklistResponseType.DISPONIBLE_NON_DISPONIBLE, orderIndex: 33 },
  ];

  const count = await prisma.checklistItem.count();
  if (count === 0) {
    await prisma.checklistItem.createMany({ data: checklistItems });
  }

  const totalInDb = await prisma.station.count();
  console.log(`✅ Base de données MY NAFTAL initialisée avec ${totalInDb} stations à travers les 58 wilayas !`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });