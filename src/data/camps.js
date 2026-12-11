export const AMENITY_OPTIONS = [
  { id: 'bait_shaar', label: 'بيت شعر', icon: 'tent' },
  { id: 'royal_tent', label: 'خيمة ملكية', icon: 'crown' },
  { id: 'fire_pit', label: 'جلسة نار', icon: 'flame' },
  { id: 'sports', label: 'ملاعب', icon: 'trophy' },
  { id: 'lighting', label: 'إنارة', icon: 'lightbulb' },
  { id: 'bathrooms', label: 'دورات مياه', icon: 'bath' },
];

export const PRICING_TYPE_OPTIONS = [
  { id: 'daily', label: 'يومي', unitLabel: 'يومي' },
  { id: 'weekly', label: 'أسبوعي', unitLabel: 'أسبوعي' },
  { id: 'monthly', label: 'شهري', unitLabel: 'شهري' },
  { id: 'custom', label: 'أخرى / باقة مخصصة', unitLabel: 'حسب الباقة' },
];

export const EXTRA_SERVICE_PRESETS = [
  'بلايستيشن / سوني',
  'حطب سمر وتدفئة',
  'ضيافة قهوة سعودية وتمر',
  'بروجكتر وشاشة سينما',
  'تجهيز شواء ومطبخ',
];

export const REGION_OPTIONS = [
  'الرياض - الثمامة',
  'القصيم - المذنب',
  'حائل',
  'العلا',
  'الشرقية - نصف القمر',
  'الطائف - الهدا',
];

export const CATEGORY_OPTIONS = ['عوائل', 'عزاب'];

export const PLACE_TYPE_OPTIONS = ['شاليه', 'استراحة', 'مخيم'];

export const PLACE_TYPE_FILTERS = [
  { value: 'الكل', label: 'الكل' },
  { value: 'شاليه', label: 'الشاليهات' },
  { value: 'استراحة', label: 'الاستراحات' },
  { value: 'مخيم', label: 'المخيمات' },
];

export const DEFAULT_IMAGE_BY_TYPE = {
  شاليه: '/images/chalet-modern.jpg',
  استراحة: '/images/istraha-modern.jpg',
  مخيم: '/images/camp-thumamah.jpg',
};

export const IMAGE_PRESETS = [
  { label: 'شاليه حديث بمسبح', url: '/images/chalet-modern.jpg', placeType: 'شاليه' },
  { label: 'استراحة حديثة بمسبح', url: '/images/istraha-modern.jpg', placeType: 'استراحة' },
  { label: 'مخيم الثمامة الفاخر', url: '/images/camp-thumamah.jpg', placeType: 'مخيم' },
  { label: 'مخيم العلا الصحراوي', url: '/images/camp-alula.jpg', placeType: 'مخيم' },
  { label: 'مخيم القصيم العائلي', url: '/images/camp-qassim.jpg', placeType: 'مخيم' },
  { label: 'مخيم حائل التراثي', url: '/images/camp-hail.jpg', placeType: 'مخيم' },
  { label: 'مخيم نصف القمر', url: '/images/camp-khobar.jpg', placeType: 'مخيم' },
];

export const INITIAL_CAMPS = [
  {
    id: 'camp-thumamah-royal',
    placeType: 'مخيم',
    name: 'مخيم رمال الثمامة الملكي',
    region: 'الرياض - الثمامة',
    category: 'عوائل',
    pricePerNight: 0,
    pricingType: 'daily',
    customPackageLabel: '',
    extraServices: [
      { id: 'ext-1', name: 'بلايستيشن / سوني', price: 0 },
      { id: 'ext-2', name: 'حطب سمر وتدفئة', price: 0 },
      { id: 'ext-3', name: 'ضيافة قهوة سعودية وتمر', price: 0 },
    ],
    capacity: 40,
    rating: 4.9,
    reviewsCount: 128,
    image: '/images/camp-thumamah.jpg',
    hostName: 'أبو فهد السبيعي',
    coordinates: '25.2145° N, 46.6782° E',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=25.2145,46.6782',
    distanceFromCity: '45 دقيقة من وسط الرياض',
    roadAccess: 'طريق معبد بالكامل ومناسب لجميع السيارات',
    amenities: ['بيت شعر', 'خيمة ملكية', 'جلسة نار', 'ملاعب', 'إنارة', 'دورات مياه'],
    bookedDates: ['2026-12-11', '2026-12-12', '2026-12-18', '2026-12-19', '2026-12-25'],
    description:
      'تجربة كشتة فاخرة في قلب نفود الثمامة الذهبية، يجمع المخيم بين أصالة بيت الشعر المجهز بالفرش التراثي الفاخر والخيمة الملكية المكيفة، مع جلسة سمر خارجية دافئة، وملاعب طائرة وقدم مضاءة بالكامل، ودورات مياه فندقية مستقلة ومطبخ متكامل لخدمة العائلات.',
  },
  {
    id: 'camp-alula-canyon',
    placeType: 'مخيم',
    name: 'نُزل صخور العلا الصحراوي',
    region: 'العلا',
    category: 'عوائل',
    pricePerNight: 0,
    pricingType: 'daily',
    customPackageLabel: '',
    extraServices: [
      { id: 'ext-4', name: 'ضيافة قهوة سعودية وتمر', price: 0 },
      { id: 'ext-5', name: 'جلسة رصد نجوم وتلسكوب', price: 0 },
    ],
    capacity: 18,
    rating: 5.0,
    reviewsCount: 86,
    image: '/images/camp-alula.jpg',
    hostName: 'مشاري البلوي',
    coordinates: '26.6481° N, 37.9175° E',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=26.6481,37.9175',
    distanceFromCity: '20 دقيقة من البلدة القديمة',
    roadAccess: 'مسار رملي ممهد (يفضل الدفع الرباعي)',
    amenities: ['خيمة ملكية', 'جلسة نار', 'إنارة', 'دورات مياه'],
    bookedDates: ['2026-12-10', '2026-12-15', '2026-12-16', '2026-12-24', '2026-12-25'],
    description:
      'مخيم بوتيك خاص محاط بتكوينات العلا الصخرية الشاهقة تحت سماء صافية مرصعة بالنجوم. يوفر خياماً ملكية عازلة للحرارة والبرودة، جلسة نار حجرية مع ضيافة القهوة السعودية والتمر، وإضاءة دافئة تمنحك هدوءاً استثنائياً وخصوصية تامة.',
  },
  {
    id: 'camp-qassim-mithnab',
    placeType: 'مخيم',
    name: 'مخيم ليالي المذنب البرّي',
    region: 'القصيم - المذنب',
    category: 'عوائل',
    pricePerNight: 0,
    pricingType: 'weekly',
    customPackageLabel: '',
    extraServices: [
      { id: 'ext-6', name: 'حطب سمر وتدفئة', price: 0 },
      { id: 'ext-7', name: 'تجهيز شواء ومطبخ', price: 0 },
    ],
    capacity: 35,
    rating: 4.8,
    reviewsCount: 94,
    image: '/images/camp-qassim.jpg',
    hostName: 'سليمان المطيري',
    coordinates: '25.8602° N, 44.2219° E',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=25.8602,44.2219',
    distanceFromCity: '15 دقيقة من منتزه المذنب',
    roadAccess: 'وصول سهل لجميع أنواع المركبات',
    amenities: ['بيت شعر', 'خيمة ملكية', 'جلسة نار', 'ملاعب', 'إنارة', 'دورات مياه'],
    bookedDates: ['2026-12-12', '2026-12-13', '2026-12-20'],
    description:
      'وجهة عائلية متكاملة في روضة المذنب الهادئة، يتميز بمساحات خضراء ورملية نظيفة للأطفال، ملعب كرة طائرة مضاء، بيت شعر رحب مع مشب حطب، وخيمة استقبال ملكية مع دورات مياه مجهزة بسخانات مياه فورية.',
  },
  {
    id: 'camp-hail-aja',
    placeType: 'مخيم',
    name: 'مخيم قمم أجا التراثي',
    region: 'حائل',
    category: 'عزاب',
    pricePerNight: 0,
    pricingType: 'daily',
    customPackageLabel: '',
    extraServices: [
      { id: 'ext-8', name: 'بلايستيشن / سوني', price: 0 },
      { id: 'ext-9', name: 'بروجكتر وشاشة سينما', price: 0 },
    ],
    capacity: 25,
    rating: 4.7,
    reviewsCount: 63,
    image: '/images/camp-hail.jpg',
    hostName: 'طلال الشمري',
    coordinates: '27.5114° N, 41.6905° E',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=27.5114,41.6905',
    distanceFromCity: '25 دقيقة من مدينة حائل',
    roadAccess: 'طريق مسفلت مع وصلة رملية قصيرة 300 متر',
    amenities: ['بيت شعر', 'جلسة نار', 'ملاعب', 'إنارة', 'دورات مياه'],
    bookedDates: ['2026-12-14', '2026-12-18', '2026-12-26'],
    description:
      'جلسة شبابية أصيلة على سفوح جبال أجا الساحرة في حائل. يضم بيت شعر كبير مجهز بشاشة عرض ومكبرات صوت، دكة سمر دائرية، ملعب كرة قدم رملي، وشبكة إنارة شمسية قوية مع توفر الحطب والفحم.',
  },
  {
    id: 'camp-khobar-halfmoon',
    placeType: 'مخيم',
    name: 'مخيم كثبان نصف القمر',
    region: 'الشرقية - نصف القمر',
    category: 'عوائل',
    pricePerNight: 0,
    pricingType: 'daily',
    customPackageLabel: '',
    extraServices: [
      { id: 'ext-10', name: 'تجهيز شواء ومطبخ', price: 0 },
    ],
    capacity: 30,
    rating: 4.9,
    reviewsCount: 77,
    image: '/images/camp-khobar.jpg',
    hostName: 'خالد الدوسري',
    coordinates: '26.1538° N, 50.0021° E',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=26.1538,50.0021',
    distanceFromCity: '30 دقيقة من الخبر',
    roadAccess: 'طريق معبد مباشر حتى بوابة المخيم',
    amenities: ['خيمة ملكية', 'جلسة نار', 'ملاعب', 'إنارة', 'دورات مياه'],
    bookedDates: ['2026-12-11', '2026-12-19', '2026-12-20'],
    description:
      'إطلالة ساحرة تجمع بين نعومة الكثبان الرملية ونسيم شاطئ نصف القمر. مصمم بأسلوب حديث يجمع بين الأرضيات الخشبية الدافئة، الخيمة الملكية الواسعة، منطقة ألعاب أطفال، وشواية حجرية متكاملة.',
  },
  {
    id: 'camp-thumamah-shabab',
    placeType: 'مخيم',
    name: 'مخيم الواحة للشباب',
    region: 'الرياض - الثمامة',
    category: 'عزاب',
    pricePerNight: 0,
    pricingType: 'custom',
    customPackageLabel: 'باقة سمر وسوني',
    extraServices: [
      { id: 'ext-11', name: 'بلايستيشن / سوني', price: 0 },
      { id: 'ext-12', name: 'حطب سمر وتدفئة', price: 0 },
    ],
    capacity: 22,
    rating: 4.6,
    reviewsCount: 51,
    image: '/images/camp-thumamah.jpg',
    hostName: 'نواف القحطاني',
    coordinates: '25.2788° N, 46.6120° E',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=25.2788,46.6120',
    distanceFromCity: '40 دقيقة من شمال الرياض',
    roadAccess: 'طريق ممهد مناسب لسيارات السيدان والدفع الرباعي',
    amenities: ['بيت شعر', 'جلسة نار', 'ملاعب', 'إنارة', 'دورات مياه'],
    bookedDates: ['2026-12-17', '2026-12-18'],
    description:
      'مخيم شبابي عملي ومرتب في منطقة الثمامة بعيداً عن صخب المدينة، يحتوي على بيت شعر واسع، جلسة نار متكاملة، ملعب طائرة مضاء، وإنارة كاملة تعمل بالمولد الصامت حتى الفجر.',
  },
];
