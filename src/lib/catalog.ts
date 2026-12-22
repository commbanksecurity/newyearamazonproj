import { Product } from "@/types";
import { getImageLookupKey } from "@/lib/imageKey";
import brandImagesJson from "@/data/brand-images.json";

const BRAND_IMAGE_MAP = brandImagesJson as Record<string, string[]>;

interface SubcategoryBlueprint {
  category: string;
  categorySlug: string;
  subcategory: string;
  brands: string[];
  templates: {
    baseName: string;
    priceRange: [number, number];
    specHighlights: string[];
    bulletPool: string[];
    material: string;
    weightRange: [number, number]; // oz
  }[];
  variants: string[];
  colors: string[];
  images: string[];
  count: number;
}

const u = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=640&q=80`;

const BLUEPRINTS: SubcategoryBlueprint[] = [
  // ==================== ELECTRONICS ====================
  {
    category: "Electronics",
    categorySlug: "electronics",
    subcategory: "Wireless Headphones",
    brands: ["Sony", "Anker Soundcore", "Bose", "JBL", "Sennheiser", "Beats", "Skullcandy", "Audio-Technica"],
    templates: [
      {
        baseName: "Active Noise Cancelling Over-Ear Wireless Headphones",
        priceRange: [49, 349],
        specHighlights: ["40H Playtime", "Hi-Res Audio", "Multipoint Bluetooth 5.3", "Fast USB-C Charge", "Spatial Sound"],
        bulletPool: [
          "Hybrid active noise cancellation blocks up to 98% of ambient engine and cabin noise",
          "Custom 40mm silk-diaphragm drivers deliver deep punchy bass and crisp vocals",
          "Up to 40 hours of continuous wireless playback with ANC on; 5-minute charge gives 4 hours",
          "Ultra-plush memory foam earcups and adjustable headband built for all-day comfort",
          "Dual-device Bluetooth 5.3 multipoint lets you switch seamlessly between laptop and phone",
        ],
        material: "Anodized Aluminum & Memory Foam",
        weightRange: [7, 11],
      },
      {
        baseName: "True Wireless Noise Cancelling Earbuds with Charging Case",
        priceRange: [29, 249],
        specHighlights: ["IPX7 Waterproof", "36H Total Battery", "Wireless Charging", "6-Mic Clear Calls", "Low-Latency Mode"],
        bulletPool: [
          "Adaptive ANC automatically tunes noise reduction to your surroundings in real time",
          "Six beamforming microphones with AI wind reduction for crystal-clear voice calls",
          "Pocket-sized USB-C and Qi wireless charging case provides 36 hours total listening time",
          "IPX7 sweat and rain resistance makes them ideal for workouts and daily commutes",
          "Includes 5 sizes of ergonomic silicone ear tips for a secure, custom acoustic seal",
        ],
        material: "Matte Polycarbonate & Silicone",
        weightRange: [1.5, 3],
      },
    ],
    variants: ["Pro", "Max", "Studio Edition", "Ultra", "Gen 3", "Lite", "SE"],
    colors: ["Midnight Black", "Silver Frost", "Space Gray", "Deep Navy", "Warm Sand", "Graphite"],
    images: [
      u("1505740420928-5e560c06d30e"),
      u("1583394838336-acd977736f90"),
      u("1590658268037-6bf12165a8df"),
      u("1546435770-a3e426bf472b"),
    ],
    count: 68,
  },
  {
    category: "Electronics",
    categorySlug: "electronics",
    subcategory: "Bluetooth Speakers",
    brands: ["JBL", "Bose", "Anker Soundcore", "Sony", "Marshall", "Sonos", "Ultimate Ears", "Tribit"],
    templates: [
      {
        baseName: "Portable Waterproof Bluetooth Speaker with Deep Bass",
        priceRange: [34, 299],
        specHighlights: ["IP67 Waterproof", "24H Battery", "360° Stereo Sound", "PartyBoost Pairing", "Built-in Powerbank"],
        bulletPool: [
          "Racetrack-shaped woofer and dual passive radiators deliver room-filling 360-degree audio",
          "IP67 dustproof and waterproof construction floats and survives poolside splashes",
          "24-hour rechargeable battery doubles as a USB powerbank to top up your phone outdoors",
          "Wireless stereo pairing links two speakers together for true left-right channel sound",
          "Rugged woven fabric grille with integrated carry strap designed for travel and camping",
        ],
        material: "Woven Acoustic Fabric & Silicone",
        weightRange: [14, 38],
      },
    ],
    variants: ["Flip", "Charge", "Boom", "Mini", "Pro", "Studio", "Go"],
    colors: ["Obsidian Black", "Ocean Blue", "Forest Green", "Crimson Red", "Slate Gray", "Cream"],
    images: [
      u("1608043152269-423dbba4e7e1"),
      u("1545454675-3531b543be5d"),
      u("1589003077984-894e133dabab"),
    ],
    count: 52,
  },
  {
    category: "Electronics",
    categorySlug: "electronics",
    subcategory: "Smart Watches",
    brands: ["Garmin", "Samsung", "Apple", "Amazfit", "Fitbit", "Polar", "Withings", "TicWatch"],
    templates: [
      {
        baseName: "GPS Fitness Smartwatch with AMOLED Display & Health Tracking",
        priceRange: [69, 449],
        specHighlights: ["Built-in GPS", "14-Day Battery", "5ATM Waterproof", "Heart Rate & SpO2", "Bluetooth Calling"],
        bulletPool: [
          "Always-on 1.43-inch AMOLED display with 1000-nit brightness stays readable in direct sunlight",
          "24/7 heart rate, blood oxygen (SpO2), sleep stage analysis, and stress score tracking",
          "Dual-band multi-satellite GPS tracks runs, cycling, and hikes without needing your phone",
          "5ATM swim-proof rating with 120+ sports modes and automatic workout recognition",
          "Up to 14 days of typical battery life on a single magnetic fast charge",
        ],
        material: "Titanium Alloy Bezel & Fluoroelastomer Band",
        weightRange: [1.4, 2.6],
      },
    ],
    variants: ["44mm", "46mm Ultra", "Active", "Pro GPS", "Series 9", "Endurance", "Classic"],
    colors: ["Graphite Black", "Starlight Silver", "Titanium Gray", "Midnight Blue", "Sage Green"],
    images: [
      u("1523275335684-37898b6baf30"),
      u("1546868871-7041f2a55e12"),
      u("1579586337278-3befd40fd17a"),
    ],
    count: 55,
  },
  {
    category: "Electronics",
    categorySlug: "electronics",
    subcategory: "Portable Chargers",
    brands: ["Anker", "UGREEN", "Baseus", "Belkin", "INIU", "Sharge", "Mophie"],
    templates: [
      {
        baseName: "High-Speed USB-C Power Bank with Digital LED Display",
        priceRange: [22, 129],
        specHighlights: ["20,000mAh", "65W PD Fast Charge", "3-Port Output", "Airline Approved", "MagSafe Compatible"],
        bulletPool: [
          "High-density 20,000mAh lithium-polymer cells charge smartphones up to 4.5 times",
          "65W USB-C Power Delivery port rapidly charges laptops, tablets, and phones at full speed",
          "Smart digital LED percentage display shows exact remaining battery and live wattage",
          "MultiProtect safety suite guards against overheating, overcharging, and short circuits",
          "Compact TSA-compliant travel design slips effortlessly into carry-on bags and backpacks",
        ],
        material: "Fireproof ABS & Matte Aluminum",
        weightRange: [7, 15],
      },
    ],
    variants: ["10,000mAh Slim", "20,000mAh 65W", "25,000mAh 100W", "MagGo 10K", "Prime 140W", "Nano"],
    colors: ["Matte Black", "Space Gray", "Arctic White", "Cobalt Blue"],
    images: [
      u("1609091839311-d5365f9ff1c5"),
      u("1583863788434-e58a36330cf0"),
      u("1585338107529-13afc5f02586"),
    ],
    count: 45,
  },
  {
    category: "Electronics",
    categorySlug: "electronics",
    subcategory: "Cameras & Lenses",
    brands: ["Sony", "Canon", "Nikon", "Fujifilm", "GoPro", "DJI", "Insta360", "Sigma"],
    templates: [
      {
        baseName: "4K Mirrorless Digital Camera with Fast Autofocus Kit",
        priceRange: [299, 1499],
        specHighlights: ["4K 60fps Video", "24.2MP Sensor", "5-Axis Stabilization", "Flip Touchscreen", "Wi-Fi & Bluetooth"],
        bulletPool: [
          "High-resolution APS-C CMOS sensor captures crisp detail and low-noise low-light stills",
          "Real-time Eye Autofocus tracks people and animals effortlessly for photos and 4K video",
          "In-body 5-axis image stabilization keeps handheld shots and vlogs cinema-smooth",
          "Vari-angle articulating LCD touchscreen flips forward for vlogging and overhead framing",
          "Built-in Wi-Fi and Bluetooth transfer RAW and JPEG files straight to your phone",
        ],
        material: "Magnesium Alloy Chassis",
        weightRange: [15, 28],
      },
    ],
    variants: ["Body + 18-55mm Kit", "Creator Bundle", "Mark II", "Vlogger Edition", "Pro 4K", "Compact"],
    colors: ["Matte Black", "Classic Silver", "Graphite"],
    images: [
      u("1516035069371-29a1b244cc32"),
      u("1502920917128-1aa500764cbd"),
      u("1526170375885-4d8ecf77b99f"),
    ],
    count: 45,
  },
  {
    category: "Electronics",
    categorySlug: "electronics",
    subcategory: "Smart Home Devices",
    brands: ["Echo", "Google Nest", "Ring", "TP-Link Kasa", "Arlo", "Ecobee", "Philips Hue", "SwitchBot"],
    templates: [
      {
        baseName: "Smart Wi-Fi Security Camera & Home Hub with Night Vision",
        priceRange: [29, 229],
        specHighlights: ["2K HDR Video", "Color Night Vision", "Two-Way Audio", "Motion Alerts", "Works with Alexa"],
        bulletPool: [
          "Crystal-clear 2K QHD resolution with 160-degree wide viewing angle covers every corner",
          "Smart AI person, package, and pet detection reduces false alerts on your phone",
          "Built-in spotlight and starlight sensor deliver full-color night vision up to 30 feet",
          "Clear two-way audio lets you talk to visitors or delivery drivers from anywhere",
          "Quick 5-minute setup over dual-band Wi-Fi with local microSD or cloud recording",
        ],
        material: "Weather-Resistant Polycarbonate",
        weightRange: [5, 14],
      },
    ],
    variants: ["Indoor 2K", "Outdoor Pro", "2-Pack Bundle", "Pan-Tilt 360", "Doorbell Wired", "Mini Hub"],
    colors: ["Glacier White", "Charcoal", "Matte Black"],
    images: [
      u("1558002038-1055907df827"),
      u("1585771724684-38269d6639fd"),
      u("1557324232-b8917d3c3dcb"),
    ],
    count: 45,
  },

  // ==================== COMPUTERS & ACCESSORIES ====================
  {
    category: "Computers & Accessories",
    categorySlug: "computers",
    subcategory: "Laptops & Ultrabooks",
    brands: ["Apple", "Dell", "Lenovo", "ASUS", "HP", "Acer", "LG Gram", "MSI"],
    templates: [
      {
        baseName: "Ultra-Thin Laptop with 16GB RAM, 512GB NVMe SSD & Full HD Display",
        priceRange: [449, 1699],
        specHighlights: ["16GB DDR5 RAM", "512GB PCIe SSD", "15-Hour Battery", "Backlit Keyboard", "Wi-Fi 6E"],
        bulletPool: [
          "Next-generation multi-core processor handles multitasking, coding, and creative apps smoothly",
          "16GB high-bandwidth memory and 512GB NVMe SSD boot in seconds with zero lag",
          "Anti-glare IPS display with 100% sRGB color accuracy and ultra-thin micro-edge bezels",
          "All-day 15-hour battery with rapid USB-C charging reaches 50% in just 30 minutes",
          "Precision aluminum unibody weighs under 3.1 lbs with Thunderbolt 4 and HDMI 2.1 ports",
        ],
        material: "CNC Machined Aluminum",
        weightRange: [42, 62],
      },
    ],
    variants: ["13.3-inch", "14-inch Pro", "15.6-inch Creator", "16-inch OLED", "1TB SSD Edition", "Touchscreen 2-in-1"],
    colors: ["Space Gray", "Silver", "Midnight", "Carbon Black"],
    images: [
      u("1517336714731-489689fd1ca8"),
      u("1496181133206-80ce9b88a853"),
      u("1525547719571-a2d4ac8945e2"),
    ],
    count: 52,
  },
  {
    category: "Computers & Accessories",
    categorySlug: "computers",
    subcategory: "Mechanical Keyboards",
    brands: ["Keychron", "Logitech", "Corsair", "Razer", "SteelSeries", "NuPhy", "EPOMAKER", "Royal Kludge"],
    templates: [
      {
        baseName: "Wireless Hot-Swappable Mechanical Keyboard with PBT Keycaps",
        priceRange: [49, 219],
        specHighlights: ["Hot-Swappable Switches", "Tri-Mode Wireless", "Gasket Mount", "RGB Backlit", "Mac & Windows"],
        bulletPool: [
          "Gasket-mounted structure with Poron acoustic foam produces a deep, creamy typing sound",
          "Hot-swappable 5-pin PCB supports tactile, linear, and clicky switches without soldering",
          "Tri-mode connectivity via 2.4GHz wireless dongle, Bluetooth 5.1 (3 devices), or USB-C",
          "Double-shot oil-resistant PBT keycaps keep legends crisp after millions of keystrokes",
          "Programmable QMK/VIA support with dedicated Mac/Windows layout toggle and aluminum knob",
        ],
        material: "CNC Aluminum Frame & PBT Keycaps",
        weightRange: [24, 42],
      },
    ],
    variants: ["75% Compact", "65% Wireless", "TKL 80%", "Full Size 100%", "Low-Profile", "Pro Custom"],
    colors: ["Carbon Black", "Retro White", "Navy Slate", "Smoky Gray", "Matcha Cream"],
    images: [
      u("1587829741301-dc798b83add3"),
      u("1618384887929-16ec33fab9ef"),
      u("1595225476474-87563907a212"),
    ],
    count: 55,
  },
  {
    category: "Computers & Accessories",
    categorySlug: "computers",
    subcategory: "Gaming Mice",
    brands: ["Logitech G", "Razer", "SteelSeries", "Pulsar", "Corsair", "HyperX", "Endgame Gear"],
    templates: [
      {
        baseName: "Ultra-Lightweight Wireless Ergonomic Mouse with 26K DPI Optical Sensor",
        priceRange: [29, 159],
        specHighlights: ["58g Ultralight", "26,000 DPI Sensor", "90H Battery", "Optical Switches", "Zero-Drag PTFE Feet"],
        bulletPool: [
          "Sub-60g engineered shell reduces wrist fatigue during marathon work or gaming sessions",
          "Flagship 26,000 DPI optical sensor tracks sub-micron movements with zero acceleration",
          "Crisp optical microswitches rated for 90 million clicks with zero double-click issues",
          "Lag-free 2.4GHz wireless technology delivers 1ms polling for tournament-grade precision",
          "Virgin-grade PTFE glide skates and braided paracord USB-C charging cable included",
        ],
        material: "Matte Grip Polymer",
        weightRange: [2, 3.8],
      },
    ],
    variants: ["Superlight", "Pro Wireless", "Ergonomic Vertical", "Master MX", "Mini", "V3 Pro"],
    colors: ["Matte Black", "Frost White", "Graphite", "Cobalt Blue"],
    images: [
      u("1527864550417-7fd91fc51a46"),
      u("1615663245857-ac93bb7c39e7"),
      u("1563297007-0686b7003af7"),
    ],
    count: 48,
  },
  {
    category: "Computers & Accessories",
    categorySlug: "computers",
    subcategory: "4K Monitors",
    brands: ["LG UltraGear", "Dell UltraSharp", "Samsung", "ASUS ProArt", "BenQ", "Gigabyte", "MSI"],
    templates: [
      {
        baseName: "27-Inch 4K UHD IPS Monitor with USB-C 90W Hub & Height-Adjustable Stand",
        priceRange: [199, 799],
        specHighlights: ["4K UHD 3840x2160", "144Hz Refresh", "USB-C 90W PD", "99% sRGB / DCI-P3", "VESA Mountable"],
        bulletPool: [
          "Razor-sharp 4K UHD IPS panel with 99% sRGB factory calibration for true-to-life color",
          "Single-cable USB-C connectivity delivers video, data, and 90W laptop charging simultaneously",
          "Flicker-free low blue light certification protects eyes during long creative or coding days",
          "Ergonomic stand offers tilt, swivel, 90-degree pivot, and smooth height adjustment",
          "Three-sided virtually borderless bezel design ideal for clean dual-monitor desk setups",
        ],
        material: "Brushed Aluminum & Matte Polymer",
        weightRange: [140, 220],
      },
    ],
    variants: ["27-inch 4K IPS", "32-inch 4K Curved", "34-inch Ultrawide", "27-inch 165Hz QHD", "Portable 15.6-inch"],
    colors: ["Matte Black", "Silver Stand", "Space Gray"],
    images: [
      u("1527443224154-c4a3942d3acf"),
      u("1585792180666-f7347c490ee2"),
      u("1547119957-637f8679db1e"),
    ],
    count: 45,
  },
  {
    category: "Computers & Accessories",
    categorySlug: "computers",
    subcategory: "SSDs & Storage",
    brands: ["Samsung", "SanDisk", "Crucial", "WD Black", "Sabrent", "SK hynix", "Seagate"],
    templates: [
      {
        baseName: "Portable NVMe External SSD with Rugged Water-Resistant Shell",
        priceRange: [49, 289],
        specHighlights: ["2,000 MB/s Read", "USB 3.2 Gen 2x2", "IP65 Rugged", "256-Bit AES Encryption", "5-Year Warranty"],
        bulletPool: [
          "Blazing-fast NVMe solid-state speeds up to 2,000 MB/s transfer 4K footage in seconds",
          "IP65 water and dust resistance with 2-meter drop protection keeps your data safe on location",
          "Plug-and-play compatibility with macOS, Windows, iPadOS, iPhone 15/16 Pro, and PS5",
          "Hardware 256-bit AES password protection secures private work and project archives",
          "Includes both USB-C to USB-C and USB-C to USB-A braided cables right in the box",
        ],
        material: "Forged Aluminum & Silicone Bumper",
        weightRange: [1.8, 4.2],
      },
    ],
    variants: ["1TB", "2TB", "4TB Pro", "500GB Compact", "PCIe Gen4 Internal 2TB", "Rugged Extreme"],
    colors: ["Obsidian Black", "Titanium Gray", "Cobalt Blue", "Rescue Orange"],
    images: [
      u("1597872200969-2b65d56bd16b"),
      u("1531492746076-161ca9bcad58"),
      u("1562976540-1502c2145186"),
    ],
    count: 48,
  },
  {
    category: "Computers & Accessories",
    categorySlug: "computers",
    subcategory: "USB-C Hubs & Webcams",
    brands: ["Anker", "UGREEN", "CalDigit", "Logitech", "Elgato", "Satechi", "OBSBOT"],
    templates: [
      {
        baseName: "10-in-1 Aluminum USB-C Hub & 4K HDMI Docking Station",
        priceRange: [24, 189],
        specHighlights: ["4K 60Hz HDMI", "100W Pass-Through", "Gigabit Ethernet", "SD/TF Card Reader", "10Gbps USB-C"],
        bulletPool: [
          "Expands a single laptop USB-C port into 4K HDMI, Gigabit Ethernet, SD/TF, and 3x USB-A",
          "100W Power Delivery pass-through keeps your laptop charged while powering all peripherals",
          "10Gbps high-speed data ports move large photo libraries and backups effortlessly",
          "Precision CNC-milled aluminum housing dissipates heat rapidly for stable performance",
          "Driver-free plug-and-play setup for MacBook, Windows ultrabooks, Chromebooks, and iPad Pro",
        ],
        material: "Space Gray CNC Aluminum",
        weightRange: [3.2, 8.5],
      },
    ],
    variants: ["7-in-1 Slim", "10-in-1 Pro", "12-in-1 Dual HDMI", "4K Auto-Focus Webcam", "Thunderbolt 4 Dock"],
    colors: ["Space Gray", "Silver", "Matte Black"],
    images: [
      u("1625842268584-8f3296236761"),
      u("1588872657578-7efd1f1555ed"),
      u("1593642632559-0c6d3fc62b89"),
    ],
    count: 45,
  },

  // ==================== HOME & KITCHEN ====================
  {
    category: "Home & Kitchen",
    categorySlug: "home-kitchen",
    subcategory: "Kitchen Appliances",
    brands: ["Ninja", "Instant Pot", "COSORI", "Breville", "KitchenAid", "Cuisinart", "Vitamix", "Hamilton Beach"],
    templates: [
      {
        baseName: "Digital Air Fryer & 6-in-1 Multi-Cooker with Nonstick Basket",
        priceRange: [59, 299],
        specHighlights: ["6-Quart Capacity", "450°F Max Crisp", "Dishwasher Safe", "Up to 75% Less Fat", "100+ Recipes"],
        bulletPool: [
          "360-degree rapid convection airflow crisps fries, wings, and veggies with up to 75% less oil",
          "6 one-touch cooking presets: Air Fry, Roast, Bake, Reheat, Broil, and Dehydrate",
          "Spacious 6-quart ceramic-coated nonstick basket fits a whole 5-lb chicken for family meals",
          "Whisper-quiet fan and smart shake reminder ensure evenly browned results every time",
          "PFOA-free basket and crisper plate slide straight into the dishwasher for 30-second cleanup",
        ],
        material: "Brushed Stainless Steel & Ceramic Nonstick",
        weightRange: [160, 240],
      },
    ],
    variants: ["4-Quart Compact", "6-Quart Family", "DualZone 8-Quart", "Smart Wi-Fi Pro", "Stainless Deluxe", "XL 10-Quart"],
    colors: ["Matte Black", "Brushed Stainless", "Cloud White", "Slate Gray", "Navy Blue"],
    images: [
      u("1585515320310-259814833e62"),
      u("1556911220-bff31c812dba"),
      u("1574269909862-7e1d70bb8078"),
    ],
    count: 68,
  },
  {
    category: "Home & Kitchen",
    categorySlug: "home-kitchen",
    subcategory: "Cookware Sets",
    brands: ["All-Clad", "Caraway", "Lodge", "HexClad", "Calphalon", "Le Creuset", "GreenPan", "T-fal"],
    templates: [
      {
        baseName: "Non-Toxic Ceramic Nonstick Cookware Pots and Pans Set",
        priceRange: [44, 389],
        specHighlights: ["PFAS & PFOA Free", "Induction Ready", "Oven Safe 500°F", "Stay-Cool Handles", "Tempered Glass Lids"],
        bulletPool: [
          "Naturally slick mineral ceramic nonstick coating releases eggs effortlessly with minimal butter",
          "Heavy-gauge tri-ply base heats evenly with zero hot spots across gas, electric, and induction",
          "100% free of PFAS, PFOA, PTFE, lead, and cadmium for worry-free everyday family cooking",
          "Riveted stainless steel handles stay comfortable to grip and are oven-safe up to 500°F",
          "Includes matching vented tempered glass lids and felt pan protectors for scratch-free storage",
        ],
        material: "Hard-Anodized Aluminum & Ceramic",
        weightRange: [110, 260],
      },
    ],
    variants: ["10-Piece Set", "12-Piece Pro", "Cast Iron Skillet 12-inch", "Dutch Oven 6QT", "3-Piece Fry Pan Set", "Chef Series"],
    colors: ["Cream White", "Sage Green", "Charcoal Black", "Navy Blue", "Brushed Steel", "Terracotta"],
    images: [
      u("1584990347449-a2d4c2c044c9"),
      u("1556909114-f6e7ad7d3136"),
      u("1590794056226-79ef3a8147e1"),
    ],
    count: 58,
  },
  {
    category: "Home & Kitchen",
    categorySlug: "home-kitchen",
    subcategory: "Coffee & Espresso",
    brands: ["Breville", "De'Longhi", "Nespresso", "Fellow", "Keurig", "OXO", "Chemex", "Moccamaster"],
    templates: [
      {
        baseName: "Barista Espresso Machine with Built-In Conical Burr Grinder & Milk Frother",
        priceRange: [49, 649],
        specHighlights: ["15-Bar Italian Pump", "PID Temp Control", "Steam Wand", "Built-in Grinder", "Fast 30s Heat-Up"],
        bulletPool: [
          "Precision 15-bar pressure extraction unlocks rich golden crema and balanced espresso flavor",
          "Digital PID temperature control keeps brew water at the optimal 200°F from start to finish",
          "Commercial-style 360-degree steam wand creates velvety microfoam for lattes and cappuccinos",
          "Integrated stainless steel conical burr grinder offers 18 grind settings for fresh beans",
          "Removable 67-oz water tank and slide-out drip tray make morning refills effortless",
        ],
        material: "Brushed Stainless Steel",
        weightRange: [95, 290],
      },
    ],
    variants: ["Espresso Pro", "Pour-Over Kettle", "12-Cup Thermal Drip", "Cold Brew Maker", "Single-Serve Compact", "Burr Grinder"],
    colors: ["Brushed Stainless", "Matte Black", "Sea Salt White", "Damson Blue"],
    images: [
      u("1517668808822-9ebb02f2a0e6"),
      u("1495474472287-4d71bcdd2085"),
      u("1514432324607-a09d9b4aefdd"),
    ],
    count: 55,
  },
  {
    category: "Home & Kitchen",
    categorySlug: "home-kitchen",
    subcategory: "Bedding & Linen",
    brands: ["Brooklinen", "Mellanni", "Bedsure", "Casper", "Coop Home Goods", "Utopia Bedding", "Parachute"],
    templates: [
      {
        baseName: "Luxury 100% Organic Cotton Sateen Sheet Set — Breathable Cooling Weave",
        priceRange: [29, 179],
        specHighlights: ["OEKO-TEX Certified", "Deep 16\" Pockets", "Cooling Breathable", "Wrinkle Resistant", "4-Piece Set"],
        bulletPool: [
          "Long-staple 480-thread-count organic cotton sateen feels buttery soft and gets softer every wash",
          "Naturally breathable weave regulates body temperature for cool, sweat-free sleep all night",
          "Extra-deep 16-inch fitted sheet with 360-degree elastic grips plush mattresses without slipping",
          "OEKO-TEX Standard 100 certified free from harsh chemicals and safe for sensitive skin",
          "Includes 1 flat sheet, 1 deep-pocket fitted sheet, and 2 envelope-closure pillowcases",
        ],
        material: "100% Organic Long-Staple Cotton",
        weightRange: [48, 85],
      },
    ],
    variants: ["Queen 4-Piece", "King 4-Piece", "Full 4-Piece", "Twin XL", "Down Alternative Comforter", "Memory Foam Pillow 2-Pack"],
    colors: ["Crisp White", "Oatmeal Beige", "Sage Green", "Slate Gray", "Dusty Blue", "Charcoal"],
    images: [
      u("1522771739844-6a9f6d5f14af"),
      u("1631049307264-da0ec9d70304"),
      u("1505693416388-ac5ce068fe85"),
    ],
    count: 55,
  },
  {
    category: "Home & Kitchen",
    categorySlug: "home-kitchen",
    subcategory: "Home Décor",
    brands: ["Umbra", "Rivet", "Yankee Candle", "Safavieh", "Mkono", "West Elm Style", "Paddywax"],
    templates: [
      {
        baseName: "Modern Minimalist Ceramic Vase & Accent Décor Set for Living Room",
        priceRange: [19, 139],
        specHighlights: ["Handcrafted Finish", "Matte Textured Glaze", "Gift-Ready Box", "Scratch-Free Base", "Modern Aesthetic"],
        bulletPool: [
          "Artisan-crafted stoneware with a refined matte finish elevates shelves, mantels, and tables",
          "Watertight interior holds fresh floral bouquets as well as dried pampas grass and stems",
          "Protective cork pads underneath prevent scratches on hardwood and marble surfaces",
          "Timeless neutral palette blends seamlessly with Scandinavian, boho, and modern interiors",
          "Arrives in double-walled foam gift packaging backed by a hassle-free breakage guarantee",
        ],
        material: "Kiln-Fired Matte Ceramic",
        weightRange: [24, 90],
      },
    ],
    variants: ["3-Piece Set", "Large Statement 14-inch", "Framed Wall Mirror", "Woven Area Rug 5x7", "Soy Candle Trio", "Floating Wall Shelves"],
    colors: ["Warm Ivory", "Sandstone", "Matte Black", "Terracotta", "Olive Green"],
    images: [
      u("1513519245088-0e12902e5a38"),
      u("1586023492125-27b2c045efd7"),
      u("1616486338812-3dadae4b4ace"),
    ],
    count: 50,
  },
  {
    category: "Home & Kitchen",
    categorySlug: "home-kitchen",
    subcategory: "Storage & Organization",
    brands: ["OXO Good Grips", "SimpleHouseware", "Rubbermaid", "mDesign", "YAMAZAKI", "iDesign", "Songmics"],
    templates: [
      {
        baseName: "Airtight Pantry Food Storage Containers Set with Locking Lids & Labels",
        priceRange: [18, 89],
        specHighlights: ["BPA-Free Tritan", "100% Leakproof", "Stackable Modular", "Chalkboard Labels", "Dishwasher Safe"],
        bulletPool: [
          "Silicone-gasket 4-hinge locking lids create a 100% airtight seal to keep dry goods fresh",
          "Crystal-clear BPA-free containers let you see pasta, flour, coffee, and snacks at a glance",
          "Space-saving modular stackable design instantly declutters kitchen cabinets and pantries",
          "Includes reusable chalkboard labels, white marker, and nested measuring scoops",
          "Stain-resistant and top-rack dishwasher safe for effortless everyday maintenance",
        ],
        material: "BPA-Free Shatterproof Polymer",
        weightRange: [32, 95],
      },
    ],
    variants: ["14-Piece Pantry Set", "24-Piece Mega Set", "Under-Sink Organizer", "Closet Fabric Bins 6-Pack", "Spice Rack 3-Tier", "Shoe Rack Tower"],
    colors: ["Crystal Clear", "Matte White", "Bamboo Trim", "Charcoal Gray"],
    images: [
      u("1584568694244-14fbdf83bd30"),
      u("1556910103-1c02745aae4d"),
      u("1616046229478-9901c5536a45"),
    ],
    count: 48,
  },

  // ==================== BEAUTY & PERSONAL CARE ====================
  {
    category: "Beauty & Personal Care",
    categorySlug: "beauty",
    subcategory: "Skin Care",
    brands: ["CeraVe", "La Roche-Posay", "The Ordinary", "Neutrogena", "Paula's Choice", "COSRX", "Kiehl's", "Laneige"],
    templates: [
      {
        baseName: "Hydrating Hyaluronic Acid + Niacinamide Daily Facial Serum & Moisturizer",
        priceRange: [14, 78],
        specHighlights: ["Dermatologist Tested", "Fragrance-Free", "Non-Comedogenic", "24H Hydration", "Cruelty-Free"],
        bulletPool: [
          "Multi-molecular hyaluronic acid and vitamin B5 deeply plump and hydrate dry, dull skin",
          "5% Niacinamide visibly minimizes pores, evens skin tone, and strengthens the moisture barrier",
          "Lightweight, fast-absorbing gel-serum layers smoothly under SPF and daily makeup",
          "Fragrance-free, paraben-free, and non-comedogenic formula gentle enough for sensitive skin",
          "Clinically tested to deliver visibly smoother, brighter skin in just 14 days of daily use",
        ],
        material: "UV-Protected Glass Dropper Bottle",
        weightRange: [2, 6],
      },
    ],
    variants: ["1.7 fl oz", "3.4 fl oz Value Size", "Retinol Night Cream", "SPF 50 Mineral Sunscreen", "Gentle Foaming Cleanser", "Vitamin C 15% Glow"],
    colors: ["Original Formula", "Sensitive Skin", "Ultra-Rich", "Oil-Free Gel"],
    images: [
      u("1556228720-195a672e8a03"),
      u("1620916566398-39f1143ab7be"),
      u("1570194065650-d99fb4b8ccb0"),
    ],
    count: 68,
  },
  {
    category: "Beauty & Personal Care",
    categorySlug: "beauty",
    subcategory: "Hair Care & Styling",
    brands: ["Dyson", "Shark", "Revlon", "Olaplex", "Moroccanoil", "GHD", "T3", "OUAI"],
    templates: [
      {
        baseName: "High-Speed Ionic Hair Dryer & Multi-Styler with Magnetic Attachments",
        priceRange: [28, 349],
        specHighlights: ["110,000 RPM Motor", "Zero Heat Damage", "Ionic Anti-Frizz", "3 Magnetic Nozzles", "Ultra-Quiet"],
        bulletPool: [
          "High-velocity brushless motor dries thick hair up to 3x faster than traditional blow dryers",
          "Intelligent thermal sensor measures airflow 100 times per second to prevent heat damage",
          "Negative ion generator seals hair cuticles for glossy, frizz-free salon blowouts at home",
          "Includes magnetic smoothing concentrator, curl diffuser, and flyaway finishing attachment",
          "Featherweight 0.9-lb ergonomic design with 9-foot salon swivel cord reduces arm strain",
        ],
        material: "Soft-Touch Ceramic & Alloy",
        weightRange: [12, 26],
      },
    ],
    variants: ["Pro Hair Dryer", "One-Step Volumizer", "Ceramic Flat Iron", "Argan Repair Oil", "Bond Repair Mask", "Curling Wand 1.25\""],
    colors: ["Pearl White", "Rose Gold", "Matte Black", "Champagne", "Plum"],
    images: [
      u("1522337360788-8b13dee7a37e"),
      u("1527799820374-dcf8d9d4a388"),
      u("1596462502278-27bfdc403348"),
    ],
    count: 55,
  },
  {
    category: "Beauty & Personal Care",
    categorySlug: "beauty",
    subcategory: "Fragrances",
    brands: ["Jo Malone", "Versace", "Dior", "Calvin Klein", "YSL", "Maison Margiela", "Marc Jacobs"],
    templates: [
      {
        baseName: "Eau de Parfum Long-Lasting Signature Fragrance Spray",
        priceRange: [39, 165],
        specHighlights: ["100ml / 3.4 fl oz", "Long-Lasting 10H+", "Fine Mist Atomizer", "Gift Boxed", "Signature Scent"],
        bulletPool: [
          "Layered opening notes of bright bergamot and mandarin transition into warm cedarwood",
          "High-concentration Eau de Parfum formulation lingers effortlessly for 10+ hours",
          "Precision fine-mist atomizer distributes an even, light veil with every spray",
          "Sculpted heavy glass flacon with magnetic cap makes an impressive vanity centerpiece",
          "Ideal versatile scent for office days, evening outings, and special gift occasions",
        ],
        material: "Cut Crystal Glass Flacon",
        weightRange: [6, 12],
      },
    ],
    variants: ["50ml Travel", "100ml Full Size", "Discovery Set 5x10ml", "Intense Edition", "Fresh Citrus", "Warm Vanilla Amber"],
    colors: ["Gold Edition", "Noir", "Botanical Clear", "Amber"],
    images: [
      u("1541643600914-78b084683601"),
      u("1594035910387-fea47794261f"),
      u("1592945403244-b3fbafd7f539"),
    ],
    count: 48,
  },
  {
    category: "Beauty & Personal Care",
    categorySlug: "beauty",
    subcategory: "Makeup",
    brands: ["Maybelline", "Rare Beauty", "NYX", "Charlotte Tilbury", "Fenty", "e.l.f.", "MAC"],
    templates: [
      {
        baseName: "Velvet Matte & Shimmer Pro Makeup Palette + Soft Brush Kit",
        priceRange: [12, 68],
        specHighlights: ["Highly Pigmented", "16H Crease-Proof", "Vegan & Cruelty-Free", "Buildable Blend", "Travel Mirror"],
        bulletPool: [
          "Richly pigmented, finely milled powders blend seamlessly without fallout or patchiness",
          "Curated mix of everyday warm neutrals, soft mattes, and luminous metallic shimmers",
          "Long-wearing 16-hour crease-proof formula stays vibrant from morning through evening",
          "100% vegan, dermatologist-tested, and safe for sensitive eyes and contact lens wearers",
          "Slim magnetic compact with built-in full-size mirror slips cleanly into any clutch",
        ],
        material: "Recyclable Compact & Synthetic Bristles",
        weightRange: [3, 9],
      },
    ],
    variants: ["18-Shade Eyeshadow Palette", "Liquid Blush Duo", "Setting Spray", "12-Piece Brush Set", "Tinted Lip Oil", "Waterproof Mascara"],
    colors: ["Warm Nude", "Rose Mauve", "Soft Berry", "Golden Bronze", "Universal Clear"],
    images: [
      u("1522335789203-aabd1fc54bc9"),
      u("1512496015851-a90fb38ba796"),
      u("1596462502278-27bfdc403348"),
    ],
    count: 52,
  },
  {
    category: "Beauty & Personal Care",
    categorySlug: "beauty",
    subcategory: "Bath & Body",
    brands: ["Aveeno", "Dove", "Sol de Janeiro", "Aesop", "Method", "Dr Teal's", "Tree Hut"],
    templates: [
      {
        baseName: "Botanical Shea Butter Body Wash & Whipped Hydration Cream Set",
        priceRange: [14, 58],
        specHighlights: ["Sulfate-Free", "Plant-Derived Oils", "24H Softness", "Essential Oils", "Pump Dispenser"],
        bulletPool: [
          "Whipped shea butter, sweet almond oil, and oat extract replenish dry skin on contact",
          "Sulfate-free, pH-balanced lather cleanses thoroughly without stripping natural moisture",
          "Calming eucalyptus, lavender, and vanilla botanical essential oils turn showers into a spa",
          "Fast-absorbing body butter leaves a silky satin sheen with zero greasy residue",
          "Generous family-size pump bottles made with 100% post-consumer recycled plastic",
        ],
        material: "Recycled PET Pump Bottle",
        weightRange: [12, 34],
      },
    ],
    variants: ["16 oz Pump", "32 oz Twin Pack", "Sugar Body Scrub", "Epsom Bath Salts 3-lb", "Hand Cream Trio", "Spa Gift Box"],
    colors: ["Eucalyptus Mint", "Lavender Vanilla", "Coconut Shea", "Warm Amber", "Unscented"],
    images: [
      u("1608248543803-ba4f8c70ae0b"),
      u("1556228578-8c89e6adf883"),
      u("1540555700478-4be289fbecef"),
    ],
    count: 45,
  },

  // ==================== CLOTHING & ACCESSORIES ====================
  {
    category: "Clothing & Accessories",
    categorySlug: "clothing",
    subcategory: "Sneakers & Footwear",
    brands: ["Nike", "Adidas", "New Balance", "ASICS", "Brooks", "HOKA", "Puma", "Vans"],
    templates: [
      {
        baseName: "Lightweight Breathable Mesh Running & Everyday Walking Sneakers",
        priceRange: [49, 189],
        specHighlights: ["Cloud Foam Midsole", "Breathable Knit Upper", "Non-Slip Rubber Outsole", "Arch Support", "True to Size"],
        bulletPool: [
          "Engineered air-mesh knit upper maximizes airflow to keep feet cool and dry all day",
          "Responsive dual-density foam midsole absorbs impact for effortless running and walking",
          "High-abrasion carbon rubber outsole with flex grooves grips wet pavement reliably",
          "Padded Achilles collar and contoured removable insole deliver locked-in heel comfort",
          "Featherweight construction transitions cleanly from morning workouts to casual wear",
        ],
        material: "Engineered Mesh & EVA Foam",
        weightRange: [16, 26],
      },
    ],
    variants: ["Men's Size 9", "Men's Size 10", "Men's Size 11", "Women's Size 7", "Women's Size 8", "Wide Fit"],
    colors: ["Triple Black", "Cloud White", "Navy / Gum", "Wolf Gray", "Crimson / White", "Olive"],
    images: [
      u("1542291026-7eec264c27ff"),
      u("1560769629-975ec94e6a86"),
      u("1606107557195-0e29a4b5b4aa"),
      u("1595950653106-6c9ebd614d3a"),
    ],
    count: 68,
  },
  {
    category: "Clothing & Accessories",
    categorySlug: "clothing",
    subcategory: "Watches & Jewelry",
    brands: ["Seiko", "Casio", "Citizen", "Timex", "Fossil", "Tissot", "MVMT"],
    templates: [
      {
        baseName: "Minimalist Stainless Steel Chronograph Watch with Sapphire Crystal",
        priceRange: [45, 395],
        specHighlights: ["100M Water Resistant", "Sapphire Glass", "Japanese Movement", "Quick-Release Strap", "Luminous Hands"],
        bulletPool: [
          "Precision Japanese quartz movement keeps time accurate to within seconds per month",
          "Scratch-resistant sapphire crystal lens protects the sunburst dial through daily wear",
          "316L brushed stainless steel case rated to 100 meters (10 ATM) for swimming and rain",
          "Tool-free quick-release spring bars let you swap leather and steel straps in seconds",
          "Presented in a cushioned gift box with 2-year international manufacturer warranty",
        ],
        material: "316L Stainless Steel & Italian Leather",
        weightRange: [3, 6],
      },
    ],
    variants: ["40mm Dress", "42mm Chronograph", "38mm Automatic", "Field Watch", "Dive 200M", "Mesh Bracelet"],
    colors: ["Silver / Blue Dial", "Matte Black", "Gold / Green", "Rose Gold", "Brown Leather"],
    images: [
      u("1524592094714-0f0654e20314"),
      u("1522312346375-d1a52e2b99b3"),
      u("1539874754764-5a96559165b0"),
    ],
    count: 55,
  },
  {
    category: "Clothing & Accessories",
    categorySlug: "clothing",
    subcategory: "Backpacks & Luggage",
    brands: ["Samsonite", "The North Face", "Herschel", "Peak Design", "Osprey", "Bellroy", "Travelpro"],
    templates: [
      {
        baseName: "Water-Resistant Travel Laptop Backpack with TSA 17-Inch Compartment",
        priceRange: [35, 229],
        specHighlights: ["Fits 17\" Laptop", "35L Carry-On Size", "Luggage Strap", "Hidden Anti-Theft Pocket", "Waterproof Ballistic Nylon"],
        bulletPool: [
          "Lay-flat TSA-friendly padded sleeve protects laptops up to 17 inches and tablets separately",
          "1680D water-repellent ballistic nylon and YKK zippers stand up to daily commutes and rain",
          "Contoured breathable mesh shoulder straps and pass-through luggage strap ease airport travel",
          "Smart organizer pockets hold chargers, passport, sunglasses, and dual 32-oz water bottles",
          "Expandable 35L main compartment meets personal-item carry-on rules on major airlines",
        ],
        material: "1680D Water-Resistant Ballistic Nylon",
        weightRange: [28, 52],
      },
    ],
    variants: ["22L Everyday", "35L Travel Carry-On", "Hardside Spinner 22\"", "Weekender Duffel", "Sling Bag 6L", "Camera Pack"],
    colors: ["Jet Black", "Charcoal Heather", "Navy Blue", "Olive Green", "Sand"],
    images: [
      u("1553062407-98eeb64c6a62"),
      u("1622560480605-d83c853bc5c3"),
      u("1581605405669-fcdf81165afa"),
    ],
    count: 52,
  },
  {
    category: "Clothing & Accessories",
    categorySlug: "clothing",
    subcategory: "Jackets & Apparel",
    brands: ["Carhartt", "Patagonia Style", "Columbia", "Levi's", "Champion", "Uniqlo Style", "Under Armour"],
    templates: [
      {
        baseName: "All-Weather Packable Insulated Jacket — Windproof & Water-Repellent",
        priceRange: [34, 189],
        specHighlights: ["Windproof Shell", "Packable Pouch", "Zippered Pockets", "Machine Washable", "Lightweight Warmth"],
        bulletPool: [
          "Ultralight recycled synthetic down traps body heat even in damp, chilly weather",
          "DWR water-repellent ripstop shell sheds light rain and blocks brisk mountain winds",
          "Packs neatly into its own interior chest pocket to double as a compact travel pillow",
          "Two zippered fleece-lined handwarmer pockets plus two roomy interior stash pockets",
          "Elasticated cuffs and drawcord hem seal in warmth without restricting shoulder mobility",
        ],
        material: "Recycled Ripstop Nylon & Microfleece",
        weightRange: [11, 24],
      },
    ],
    variants: ["Small", "Medium", "Large", "X-Large", "Hooded Puffer", "Heavyweight Fleece Hoodie"],
    colors: ["Obsidian Black", "Forest Green", "Navy Blue", "Stone Gray", "Burgundy", "Khaki"],
    images: [
      u("1551028719-00167b16eac5"),
      u("1591047139829-d91aecb6caea"),
      u("1556905055-8f358a7a47b2"),
    ],
    count: 55,
  },
  {
    category: "Clothing & Accessories",
    categorySlug: "clothing",
    subcategory: "Sunglasses & Eyewear",
    brands: ["Ray-Ban", "Oakley", "Maui Jim", "Goodr", "SOJOS", "Persol", "Knockaround"],
    templates: [
      {
        baseName: "Polarized UV400 Classic Frame Sunglasses with Hard Travel Case",
        priceRange: [18, 179],
        specHighlights: ["100% UV400 Protection", "HD Polarized Lens", "Anti-Glare Coating", "Spring Hinges", "Hard Case Included"],
        bulletPool: [
          "Multi-layer TAC polarized lenses eliminate harsh road, water, and snow glare instantly",
          "Certified UV400 protection blocks 100% of harmful UVA and UVB solar radiation",
          "Lightweight Italian acetate frames with reinforced stainless steel spring hinges",
          "Oleophobic anti-smudge coating repels fingerprints, sunscreen, and water droplets",
          "Includes protective hard case, microfiber cleaning cloth, and polarization test card",
        ],
        material: "Handcrafted Acetate & TAC Polarized Lens",
        weightRange: [1.1, 2.2],
      },
    ],
    variants: ["Classic Wayfarer", "Aviator Metal", "Sport Wrap", "Round Vintage", "Blue-Light Blocking"],
    colors: ["Matte Black / Smoke", "Tortoiseshell / G15", "Gold / Green", "Crystal Gray"],
    images: [
      u("1572635196237-14b3f281503f"),
      u("1511499767150-a48a237f0083"),
      u("1508296695146-257a814070b4"),
    ],
    count: 42,
  },

  // ==================== SPORTS & OUTDOORS ====================
  {
    category: "Sports & Outdoors",
    categorySlug: "sports",
    subcategory: "Exercise & Fitness",
    brands: ["Bowflex", "Rogue", "TRX", "Manduka", "CAP Barbell", "NordicTrack", "Gaiam"],
    templates: [
      {
        baseName: "Adjustable Quick-Select Dumbbell & Home Gym Strength Training Set",
        priceRange: [29, 349],
        specHighlights: ["5–52.5 lbs Range", "1-Second Weight Dial", "Knurled Steel Handle", "Space-Saving Tray", "Non-Slip Grip"],
        bulletPool: [
          "Replaces 15 pairs of traditional dumbbells with a single twist of the weight dial",
          "Precision-milled steel plates lock securely with zero rattle during presses and rows",
          "Anti-slip knurled chrome handle provides a confident grip even during sweaty HIIT sets",
          "Durable molded storage tray keeps floors protected and home gyms tidy",
          "Ideal for full-body strength training, progressive overload, and compact apartments",
        ],
        material: "Cast Iron Core & Molded Urethane",
        weightRange: [40, 480],
      },
    ],
    variants: ["Single 52.5 lb", "Pair 25 lb", "Extra-Thick Yoga Mat 6mm", "Resistance Bands 5-Set", "Kettlebell 35 lb", "Pull-Up Bar"],
    colors: ["Matte Black", "Steel Red", "Midnight Blue", "Charcoal"],
    images: [
      u("1517836357463-d25dfeac3438"),
      u("1584735935682-2f2b69dff9d2"),
      u("1576678927484-cc907957088c"),
    ],
    count: 62,
  },
  {
    category: "Sports & Outdoors",
    categorySlug: "sports",
    subcategory: "Camping & Hiking",
    brands: ["Coleman", "REI Co-op Style", "MSR", "NEMO", "Black Diamond", "YETI", "Osprey"],
    templates: [
      {
        baseName: "Ultralight 3-Season Waterproof Backpacking Tent with Aluminum Poles",
        priceRange: [44, 289],
        specHighlights: ["3000mm Waterproof", "5-Minute Setup", "Aircraft Aluminum Poles", "Dual Vestibules", "Carry Bag Included"],
        bulletPool: [
          "PU3000mm seam-taped rainfly and bathtub floor keep you bone dry in heavy downpours",
          "Color-coded 7001 aircraft-grade aluminum poles pitch in under 5 minutes by one person",
          "Full-mesh inner canopy offers stargazing views and crisp cross-ventilation without bugs",
          "Two oversized vestibules keep muddy boots and backpacks sheltered outside the sleeping area",
          "Compresses down to a trail-friendly carry sack with aluminum stakes and reflective guylines",
        ],
        material: "20D Ripstop Nylon & 7001 Aluminum",
        weightRange: [32, 110],
      },
    ],
    variants: ["2-Person Ultralight", "4-Person Dome", "20°F Down Sleeping Bag", "LED Headlamp 1000lm", "Camp Stove Kit", "Trekking Poles Pair"],
    colors: ["Forest Green", "Burnt Orange", "Slate Gray", "Alpine Blue"],
    images: [
      u("1504280390367-361c6d9f38f4"),
      u("1478131143081-80f7f84ca84d"),
      u("1523987355523-c7b5b0dd90a7"),
    ],
    count: 55,
  },
  {
    category: "Sports & Outdoors",
    categorySlug: "sports",
    subcategory: "Cycling Gear",
    brands: ["Giro", "Garmin", "Topeak", "Kryptonite", "Wahoo", "Pearl Izumi", "Lezyne"],
    templates: [
      {
        baseName: "MIPS Ventilated Road & Trail Cycling Helmet with Rear LED Safety Light",
        priceRange: [28, 179],
        specHighlights: ["MIPS Impact Protection", "22 Air Vents", "USB-C Rear LED", "Micro-Dial Fit", "260g Lightweight"],
        bulletPool: [
          "Integrated MIPS brain protection system reduces rotational forces during angled impacts",
          "22 wind-tunnel-tested vents channel cool air across your head on steep summer climbs",
          "One-hand micro-adjustment fit dial locks comfortably onto any head shape",
          "Detachable USB-C rechargeable rear LED taillight boosts dusk and city visibility",
          "Removable antimicrobial moisture-wicking pads wash clean in minutes",
        ],
        material: "In-Mold Polycarbonate & EPS Foam",
        weightRange: [9, 28],
      },
    ],
    variants: ["Medium (55-59cm)", "Large (59-63cm)", "Heavy-Duty U-Lock", "1200lm Bike Headlight", "Floor Air Pump", "Bike Phone Mount"],
    colors: ["Matte Black", "Pearl White", "Hi-Vis Yellow", "Midnight Blue", "Crimson"],
    images: [
      u("1485965120184-e220f721d03e"),
      u("1532298229144-0ec0c57515c7"),
      u("1507035895480-2b3156c31fc8"),
    ],
    count: 45,
  },
  {
    category: "Sports & Outdoors",
    categorySlug: "sports",
    subcategory: "Hydration & Bottles",
    brands: ["Hydro Flask", "YETI", "Stanley", "Owala", "Nalgene", "CamelBak", "Simple Modern"],
    templates: [
      {
        baseName: "Vacuum Insulated Stainless Steel Water Bottle with Leakproof Straw Lid",
        priceRange: [19, 54],
        specHighlights: ["24H Ice Cold", "12H Piping Hot", "18/8 Pro Steel", "BPA-Free", "Dishwasher Safe"],
        bulletPool: [
          "Double-wall copper-lined vacuum insulation keeps water ice-cold for 24 hours with zero sweat",
          "Food-grade 18/8 stainless steel never transfers metallic taste or retains lingering flavors",
          "Leakproof flip-straw lid allows effortless one-handed sipping at the gym or in the car",
          "Durable powder-coat finish resists chips and provides a secure, slip-free grip",
          "Cupholder-friendly tapered base fits standard car consoles and treadmill holders",
        ],
        material: "18/8 Food-Grade Stainless Steel",
        weightRange: [11, 20],
      },
    ],
    variants: ["24 oz Standard", "32 oz Wide Mouth", "40 oz Quencher Tumbler", "64 oz Growler", "20 oz Travel Mug"],
    colors: ["Matte Black", "Pacific Blue", "Sage Green", "Blush Pink", "Alpine White", "Sunset Coral"],
    images: [
      u("1602143407151-7111542de6e8"),
      u("1523362628745-0c100150b504"),
      u("1589365278144-c9e705f843ba"),
    ],
    count: 48,
  },

  // ==================== LIGHTING ====================
  {
    category: "Lighting",
    categorySlug: "lighting",
    subcategory: "Desk & Table Lamps",
    brands: ["BenQ", "TaoTronics", "Philips", "Lepro", "Govee", "Brightech", "Anker"],
    templates: [
      {
        baseName: "Architect LED Desk Lamp with Stepless Dimming, Eye-Care CRI 95+ & Clamp",
        priceRange: [24, 149],
        specHighlights: ["CRI 95+ True Color", "5 Color Modes", "Auto-Dimming Sensor", "Memory Function", "50,000H LED Life"],
        bulletPool: [
          "Asymmetric optical bar illuminates your desk evenly with zero screen glare or flicker",
          "CRI 95+ museum-grade LEDs reveal accurate colors for design, reading, and video calls",
          "Touch slider lets you dial color temperature from 2700K warm amber to 6500K crisp daylight",
          "Built-in ambient light sensor automatically balances desk brightness throughout the day",
          "Heavy-duty aluminum arm clamps securely to desks up to 2.4 inches thick to save workspace",
        ],
        material: "Anodized Aluminum Alloy",
        weightRange: [28, 65],
      },
    ],
    variants: ["Monitor Light Bar", "Swing-Arm Clamp", "Wireless Charging Base", "Ceramic Bedside Lamp", "Touch Nightstand Pair"],
    colors: ["Matte Black", "Brushed Silver", "Warm Brass", "Cloud White"],
    images: [
      u("1507473885765-e6ed057f782c"),
      u("1513506003901-1e6a229e2d15"),
      u("1534073828943-f801091bb18c"),
    ],
    count: 58,
  },
  {
    category: "Lighting",
    categorySlug: "lighting",
    subcategory: "Smart LED Bulbs",
    brands: ["Philips Hue", "Govee", "TP-Link Kasa", "LIFX", "Nanoleaf", "Wyze", "Sengled"],
    templates: [
      {
        baseName: "Matter-Compatible Smart Wi-Fi Color Changing LED Bulbs (16 Million Colors)",
        priceRange: [16, 119],
        specHighlights: ["1100 Lumens (75W Eq)", "Matter & Alexa", "Music Sync", "2700K–6500K White", "No Hub Needed"],
        bulletPool: [
          "Choose from 16 million vibrant RGBWW colors plus crisp tunable whites for focus or relaxing",
          "Bright 1100-lumen output uses 85% less energy than legacy 75W incandescent bulbs",
          "Works natively with Apple Home, Alexa, Google Home, and Matter over 2.4GHz Wi-Fi",
          "Custom sunrise/sunset schedules gently wake you up or turn lights off when you leave",
          "Instant group control syncs an entire room's lighting scenes with a single voice command",
        ],
        material: "Polycarbonate Diffuser & Aluminum Heatsink",
        weightRange: [6, 22],
      },
    ],
    variants: ["2-Pack A19", "4-Pack A19", "6-Pack Value", "BR30 Floodlight 4-Pack", "E12 Candelabra 4-Pack", "Starter Kit + Bridge"],
    colors: ["Full Color RGBWW", "Warm Soft White", "Daylight 5000K"],
    images: [
      u("1550985616-10810253b84d"),
      u("1565814329452-e1efa11c5b89"),
      u("1517991104123-1d56a6e81ed9"),
    ],
    count: 55,
  },
  {
    category: "Lighting",
    categorySlug: "lighting",
    subcategory: "Floor Lamps",
    brands: ["Brightech", "Govee", "IKEA Style", "EDISHINE", "Globe Electric", "Safavieh"],
    templates: [
      {
        baseName: "Modern Mid-Century Arc Floor Lamp with Linen Shade & Foot Switch",
        priceRange: [49, 199],
        specHighlights: ["Weighted Marble Base", "Warm LED Included", "68-Inch Tall", "Dimmable", "10-Min Assembly"],
        bulletPool: [
          "Graceful arched metal stem hangs softly over sofas, reading chairs, and dining corners",
          "Heavy weighted stone base keeps the tall lamp rock-steady on both hardwood and carpet",
          "Natural textured linen drum shade diffuses warm, inviting glare-free ambient light",
          "Convenient hands-free foot pedal switch lets you toggle lighting with a gentle tap",
          "Includes a long-lasting 9W warm-white LED bulb rated for 20+ years of daily use",
        ],
        material: "Brushed Brass Steel & Natural Linen",
        weightRange: [140, 240],
      },
    ],
    variants: ["Arched Standing", "RGBIC Corner Lamp", "3-Light Tree Lamp", "Shelf Floor Lamp", "Industrial Edison"],
    colors: ["Antique Brass", "Matte Black", "Brushed Nickel", "Walnut Wood"],
    images: [
      u("1540932239986-30128078f3c5"),
      u("1513506003901-1e6a229e2d15"),
      u("1507473885765-e6ed057f782c"),
    ],
    count: 48,
  },
  {
    category: "Lighting",
    categorySlug: "lighting",
    subcategory: "Ambient & Strip Lights",
    brands: ["Govee", "Philips Hue", "Nanoleaf", "Twinkly", "Kasa", "Monster"],
    templates: [
      {
        baseName: "RGBIC Smart LED Light Strip with App Control & Dynamic Music Sync",
        priceRange: [19, 129],
        specHighlights: ["32.8 ft / 10m", "Segmented RGBIC", "64 Scene Modes", "Strong 3M Adhesive", "Voice Control"],
        bulletPool: [
          "Independent IC chips display multiple flowing rainbow colors along the same strip at once",
          "Built-in high-sensitivity microphone pulses lights in sync with movies, games, and playlists",
          "Control brightness, timers, and 64+ animated scenes from your phone or Alexa/Google",
          "Reinforced 3M backing and mounting clips stick firmly behind TVs, desks, and ceilings",
          "Protective clear coating resists dust and moisture for long-term indoor decorative use",
        ],
        material: "Flexible Copper PCB & Silicone Coat",
        weightRange: [8, 24],
      },
    ],
    variants: ["16.4 ft Desk Strip", "32.8 ft Room Kit", "TV Backlight 55-65\"", "Hexagon Wall Panels 7-Pack", "Neon Rope Light 10ft"],
    colors: ["RGBIC Neon", "Warm White", "Multi-Color"],
    images: [
      u("1550684848-fac1c5b4e853"),
      u("1563089145-599997674d42"),
      u("1558591710-4b4a1ae0f04d"),
    ],
    count: 45,
  },

  // ==================== HEALTH & HOUSEHOLD ====================
  {
    category: "Health & Household",
    categorySlug: "health",
    subcategory: "Vitamins & Supplements",
    brands: ["Nature Made", "Nordic Naturals", "Thorne", "Garden of Life", "Sports Research", "Vital Proteins", "NOW Foods"],
    templates: [
      {
        baseName: "Triple-Strength Omega-3 Fish Oil + Vitamin D3 Daily Wellness Softgels",
        priceRange: [14, 58],
        specHighlights: ["USP Verified", "Non-GMO", "Gluten-Free", "90-Day Supply", "Zero Fishy Aftertaste"],
        bulletPool: [
          "Molecularly distilled wild-caught fish oil delivers 1,250mg EPA & DHA per serving",
          "Supports cardiovascular health, cognitive clarity, joint mobility, and immune defense",
          "Enteric-coated lemon-infused softgels absorb cleanly with zero fishy burps or aftertaste",
          "Third-party lab tested for purity, potency, and heavy-metal safety in a cGMP facility",
          "Free from artificial colors, gluten, dairy, and soy for clean daily nutritional support",
        ],
        material: "Amber UV-Blocking Bottle",
        weightRange: [5, 16],
      },
    ],
    variants: ["90 Softgels", "180 Softgels Value", "Magnesium Glycinate", "Daily Multivitamin", "Collagen Peptides 20oz", "Probiotic 50B CFU"],
    colors: ["Unflavored", "Natural Lemon", "Mixed Berry"],
    images: [
      u("1584308666744-24d5c474f2ae"),
      u("1550572017-edd951aa8f72"),
      u("1471864190281-a93a3070b6de"),
    ],
    count: 60,
  },
  {
    category: "Health & Household",
    categorySlug: "health",
    subcategory: "Air Purifiers",
    brands: ["LEVOIT", "Coway", "Dyson", "Blueair", "Winix", "Honeywell"],
    templates: [
      {
        baseName: "True HEPA H13 Air Purifier for Large Rooms — Allergies, Smoke & Pet Dander",
        priceRange: [69, 399],
        specHighlights: ["Covers 1,095 sq ft", "99.97% HEPA H13", "22dB Sleep Mode", "PM2.5 Air Sensor", "Smart App Control"],
        bulletPool: [
          "3-stage True HEPA H13 filtration captures 99.97% of dust, pollen, smoke, and pet dander",
          "High-efficiency activated carbon layer neutralizes cooking odors, VOCs, and pet smells",
          "Real-time laser PM2.5 air-quality sensor auto-adjusts fan speed for effortless clean air",
          "Whisper-quiet 22dB sleep mode turns off display LEDs for undisturbed bedroom rest",
          "Energy Star certified brushless motor runs 24/7 for pennies a day",
        ],
        material: "Matte ABS Housing",
        weightRange: [95, 220],
      },
    ],
    variants: ["Bedroom Compact", "Large Room 1100 sq ft", "Smart Wi-Fi Pro", "Pet Allergy Edition", "Replacement Filter 2-Pack"],
    colors: ["Pure White", "Matte Black", "Mist Gray"],
    images: [
      u("1585771724684-38269d6639fd"),
      u("1558002038-1055907df827"),
      u("1616486338812-3dadae4b4ace"),
    ],
    count: 48,
  },
  {
    category: "Health & Household",
    categorySlug: "health",
    subcategory: "Oral & Dental Care",
    brands: ["Philips Sonicare", "Oral-B", "Waterpik", "Quip", "Burst", "Colgate"],
    templates: [
      {
        baseName: "Sonic Electric Toothbrush with Pressure Sensor, 5 Modes & Travel Case",
        priceRange: [29, 199],
        specHighlights: ["62,000 Movements/Min", "Pressure Alert", "2-Min Quad Timer", "30-Day Battery", "4 Brush Heads"],
        bulletPool: [
          "High-frequency sonic vibrations remove up to 10x more plaque than a manual toothbrush",
          "Smart pressure sensor pulses gently if you brush too hard to protect delicate gums",
          "Built-in 2-minute timer with 30-second quadrant pacing ensures dentist-recommended coverage",
          "IPX7 waterproof handle lasts up to 30 days on a single USB-C charge",
          "Includes slim hard travel case and 4 Dupont-bristle replacement brush heads",
        ],
        material: "Waterproof Soft-Touch Polymer",
        weightRange: [6, 16],
      },
    ],
    variants: ["Pro 5-Mode", "2-Pack Couples Set", "Cordless Water Flosser", "Whitening Strips 20-Day", "Replacement Heads 8-Pack"],
    colors: ["Pearl White", "Midnight Black", "Rose Pink", "Navy Blue"],
    images: [
      u("1559591937-abc3a5e7d2c2"),
      u("1571781926291-c477ebfd024b"),
      u("1556228720-195a672e8a03"),
    ],
    count: 45,
  },
  {
    category: "Health & Household",
    categorySlug: "health",
    subcategory: "Massage & Recovery",
    brands: ["Theragun", "Hyperice", "Renpho", "Ekrin", "Bob and Brad", "HoMedics"],
    templates: [
      {
        baseName: "Deep Tissue Percussion Massage Gun with 6 Attachments & Brushless Motor",
        priceRange: [39, 279],
        specHighlights: ["3200 RPM Motor", "Whisper-Quiet 40dB", "6 Massage Heads", "5H Battery Life", "Zip Carry Case"],
        bulletPool: [
          "High-torque brushless motor delivers deep 12mm amplitude percussion to melt sore knots",
          "Quiet-glide acoustic housing stays under 40dB so you can recover while watching TV",
          "6 quick-swap ergonomic heads target shoulders, back, quads, calves, and trigger points",
          "5 intuitive speed levels with LED force ring guide safe recovery after intense workouts",
          "USB-C fast charging battery lasts up to 5 hours and packs neatly into the included case",
        ],
        material: "Matte Silicone & Aircraft Aluminum",
        weightRange: [22, 46],
      },
    ],
    variants: ["Pro Deep Tissue", "Mini Travel", "Heated Shiatsu Neck Massager", "Acupressure Mat", "Foam Roller Vibrating"],
    colors: ["Matte Black", "Space Gray", "Slate Blue", "Forest Green"],
    images: [
      u("1544367567-0f2fcb009e0b"),
      u("1518611012118-696072aa579a"),
      u("1576678927484-cc907957088c"),
    ],
    count: 45,
  },

  // ==================== HOME IMPROVEMENT ====================
  {
    category: "Home Improvement",
    categorySlug: "home-improvement",
    subcategory: "Cordless Power Tools",
    brands: ["DEWALT", "Milwaukee", "Makita", "Bosch", "RYOBI", "BLACK+DECKER", "CRAFTSMAN"],
    templates: [
      {
        baseName: "20V MAX Brushless Cordless Drill & Impact Driver Combo Kit with 2 Batteries",
        priceRange: [59, 329],
        specHighlights: ["Brushless Motor", "2x 20V Batteries", "Fast Charger", "Built-in LED Worklight", "Contractor Bag"],
        bulletPool: [
          "High-efficiency brushless motor delivers 57% more runtime and up to 1,500 in-lbs of torque",
          "Compact 6.3-inch front-to-back profile fits effortlessly into tight cabinets and framing",
          "2-speed all-metal transmission (0–550 / 0–2,000 RPM) handles wood, metal, and masonry",
          "3-mode bright LED worklight illuminates dark basements and under-sink repairs",
          "Includes two 20V lithium-ion batteries, rapid charger, belt hook, and heavy-duty bag",
        ],
        material: "Reinforced Glass-Filled Nylon & Steel",
        weightRange: [55, 145],
      },
    ],
    variants: ["Drill/Driver Kit", "2-Tool Combo Kit", "Orbital Sander 20V", "Circular Saw 7-1/4\"", "Oscillating Multi-Tool", "Rotary Laser Level"],
    colors: ["Industrial Yellow", "Crimson Red", "Teal Blue", "Matte Black"],
    images: [
      u("1504148455328-c376907d081c"),
      u("1530124566582-a618bc2615dc"),
      u("1581092160607-ee22621dd758"),
    ],
    count: 58,
  },
  {
    category: "Home Improvement",
    categorySlug: "home-improvement",
    subcategory: "Smart Locks & Security",
    brands: ["Schlage", "Yale", "August", "Ultraloq", "eufy Security", "Kwikset"],
    templates: [
      {
        baseName: "Keyless Entry Fingerprint & Wi-Fi Smart Deadbolt Door Lock",
        priceRange: [89, 279],
        specHighlights: ["0.3s Fingerprint Unlock", "Built-in Wi-Fi", "Auto-Lock Sensor", "ANSI Grade 1", "12-Month Battery"],
        bulletPool: [
          "Unlock 6 ways: 0.3-second biometric fingerprint, backlit keypad, app, voice, auto, or key",
          "Built-in Wi-Fi lets you lock/unlock remotely and issue temporary guest codes from anywhere",
          "BHMA/ANSI Grade 1 heavy-duty deadbolt built to withstand forced entry and harsh weather",
          "Integrated door sensor automatically locks behind you after a customizable delay",
          "Installs on standard US doors in 15 minutes with just a Phillips screwdriver—no drilling",
        ],
        material: "Zinc Alloy & Hardened Steel Bolt",
        weightRange: [38, 62],
      },
    ],
    variants: ["Wi-Fi Touchpad", "Fingerprint Pro", "Video Smart Lock", "Smart Garage Controller", "Keyed Deadbolt"],
    colors: ["Matte Black", "Satin Nickel", "Aged Bronze"],
    images: [
      u("1558002038-1055907df827"),
      u("1582139329536-e7284fece509"),
      u("1504148455328-c376907d081c"),
    ],
    count: 45,
  },
  {
    category: "Home Improvement",
    categorySlug: "home-improvement",
    subcategory: "Hardware & Tool Kits",
    brands: ["CRAFTSMAN", "DEWALT", "Wera", "Klein Tools", "iFixit", "Stanley", "GEARWRENCH"],
    templates: [
      {
        baseName: "148-Piece Mechanics & Home Repair Hand Tool Kit with Hard Carrying Case",
        priceRange: [24, 149],
        specHighlights: ["Chrome Vanadium Steel", "72-Tooth Ratchet", "Precision Bits", "Blow-Molded Case", "Lifetime Warranty"],
        bulletPool: [
          "Drop-forged chrome vanadium steel resists corrosion and exceeds ANSI torque standards",
          "72-tooth quick-release ratchet requires only a 5-degree arc swing in tight engine bays",
          "Includes SAE & Metric sockets, hex keys, magnetic screwdrivers, pliers, hammer, and level",
          "Every tool snaps into a labeled slot inside the rugged latching case so nothing goes missing",
          "Backed by a hassle-free lifetime replacement guarantee for homeowners and pros alike",
        ],
        material: "Heat-Treated Chrome Vanadium Steel",
        weightRange: [32, 180],
      },
    ],
    variants: ["64-Piece Precision", "148-Piece Home Kit", "230-Piece Mechanics", "Magnetic Stud Finder", "Heavy-Duty Tape Measure 25ft"],
    colors: ["Red / Black Case", "Yellow / Black", "Matte Steel"],
    images: [
      u("1530124566582-a618bc2615dc"),
      u("1581092160607-ee22621dd758"),
      u("1504148455328-c376907d081c"),
    ],
    count: 48,
  },
  {
    category: "Home Improvement",
    categorySlug: "home-improvement",
    subcategory: "Kitchen & Bath Fixtures",
    brands: ["Moen", "Delta", "Kraus", "Kohler", "GROHE", "Hansgrohe"],
    templates: [
      {
        baseName: "High-Arc Pull-Down Kitchen Faucet with Spot-Resist Finish & 3-Mode Sprayer",
        priceRange: [59, 289],
        specHighlights: ["Spot-Resist Finish", "Ceramic Disc Valve", "360° Swivel Spout", "Lead-Free Brass", "DIY 20-Min Install"],
        bulletPool: [
          "Spot-resistant PVD finish repels fingerprints and hard-water spots to stay gleaming clean",
          "3-function magnetic docking spray head switches between stream, power sweep, and pause",
          "Leak-free ceramic disc cartridge tested to 500,000 cycles for drip-free longevity",
          "Lead-free solid brass waterways with pre-attached braided supply lines simplify DIY install",
          "Fits 1-hole or 3-hole kitchen sinks with matching deck plate included in the box",
        ],
        material: "Solid Lead-Free Brass & Stainless Steel",
        weightRange: [65, 110],
      },
    ],
    variants: ["Pull-Down Kitchen", "Touchless Motion Sensor", "Rain Showerhead System", "Matte Bathroom Faucet", "Bidet Attachment"],
    colors: ["Matte Black", "Brushed Nickel", "Brushed Gold", "Chrome"],
    images: [
      u("1584622650111-993a426fbf0a"),
      u("1556911220-bff31c812dba"),
      u("1552321554-5fefe8c9ef14"),
    ],
    count: 42,
  },

  // ==================== GARDEN & PATIO ====================
  {
    category: "Garden & Patio",
    categorySlug: "garden",
    subcategory: "Patio Furniture",
    brands: ["Devoko", "Keter", "Christopher Knight", "Polywood", "Best Choice Products", "GCI Outdoor"],
    templates: [
      {
        baseName: "All-Weather Wicker Patio Conversation Bistro Set with Plush Washable Cushions",
        priceRange: [89, 549],
        specHighlights: ["UV-Resistant Rattan", "Rustproof Steel Frame", "Washable Covers", "Tempered Glass Table", "Easy Assembly"],
        bulletPool: [
          "Hand-woven UV-resistant PE rattan withstands sun, rain, and seasons without cracking",
          "Powder-coated rust-resistant steel frame supports up to 350 lbs per seat with stability",
          "4-inch high-density foam cushions wrapped in fade-resistant zippered polyester covers",
          "Matching tempered glass coffee table wipes clean effortlessly after outdoor gatherings",
          "Compact modular footprint transforms balconies, porches, and poolside decks instantly",
        ],
        material: "PE All-Weather Wicker & Steel",
        weightRange: [280, 620],
      },
    ],
    variants: ["3-Piece Bistro", "4-Piece Sectional", "Zero-Gravity Lounge 2-Pack", "9ft Market Umbrella", "Outdoor Storage Bench"],
    colors: ["Espresso Brown / Beige", "Charcoal Gray", "Coastal Navy", "Natural Teak"],
    images: [
      u("1600585154340-be6161a56a0c"),
      u("1560185007-cde436f6a4d0"),
      u("1416879595882-3373a0480b5b"),
    ],
    count: 48,
  },
  {
    category: "Garden & Patio",
    categorySlug: "garden",
    subcategory: "BBQ & Outdoor Dining",
    brands: ["Weber", "Traeger", "Blackstone", "Ooni", "ThermoPro", "Cuisinart Outdoors"],
    templates: [
      {
        baseName: "Heavy-Duty Outdoor Grill & Stainless Steel BBQ Griddle Station",
        priceRange: [39, 499],
        specHighlights: ["48,000 BTU Burners", "Cast Iron Grates", "Built-In Thermometer", "Side Prep Shelves", "Locking Casters"],
        bulletPool: [
          "Precision stainless steel burners deliver rapid, even searing heat across the cooking deck",
          "Porcelain-enameled cast iron grates lock in sear marks and resist rust season after season",
          "Integrated lid thermometer and electronic push-button ignition make grilling effortless",
          "Foldable stainless prep shelves with tool hooks keep tongs and seasonings within reach",
          "Removable grease management tray slides out cleanly for fast post-barbecue cleanup",
        ],
        material: "Porcelain-Enameled Steel & Cast Iron",
        weightRange: [120, 480],
      },
    ],
    variants: ["3-Burner Propane", "28-Inch Flat Top Griddle", "Portable Charcoal Kettle", "20-Piece BBQ Tool Set", "Wireless Meat Thermometer"],
    colors: ["Matte Black", "Stainless Steel", "Copper", "Crimson"],
    images: [
      u("1555939594-58d7cb561ad1"),
      u("1529193591184-b1d58069ecdd"),
      u("1544025162-d76694265947"),
    ],
    count: 45,
  },
  {
    category: "Garden & Patio",
    categorySlug: "garden",
    subcategory: "Gardening Tools",
    brands: ["Fiskars", "FELCO", "Flexzilla", "AeroGarden", "Scotts", "EGO Power+"],
    templates: [
      {
        baseName: "Ergonomic Heavy-Duty Stainless Steel Garden Tool Set with Canvas Tote",
        priceRange: [19, 149],
        specHighlights: ["Rustproof Stainless", "Soft-Grip Handles", "Bypass Pruners", "10-Piece Kit", "Washable Tote"],
        bulletPool: [
          "Thick mirror-polished stainless steel blades cut through tough roots without bending",
          "Ergonomic non-slip cushioned handles reduce wrist strain during long planting weekends",
          "Includes trowel, transplanter, hand rake, weeder, cultivator, bypass pruner, and gloves",
          "Heavy-duty 600D Oxford canvas tote with 8 exterior pockets keeps tools organized outdoors",
          "Makes a thoughtful, practical gift for backyard gardeners and raised-bed enthusiasts",
        ],
        material: "Stainless Steel & Ash Wood / Soft Grip",
        weightRange: [28, 72],
      },
    ],
    variants: ["10-Piece Tool Kit", "50ft Kink-Free Hose", "Bypass Pruning Shears", "Raised Cedar Planter", "Indoor Hydroponic Herb Garden"],
    colors: ["Forest Green", "Terracotta", "Natural Wood", "Graphite"],
    images: [
      u("1416879595882-3373a0480b5b"),
      u("1466692476868-aef1dfb1e735"),
      u("1523348837708-15d4a09cfac2"),
    ],
    count: 45,
  },
  {
    category: "Garden & Patio",
    categorySlug: "garden",
    subcategory: "Solar Garden Lights",
    brands: ["GIGALUMI", "Brightown", "Ring Solar", "Govee Outdoor", "Hampton Bay"],
    templates: [
      {
        baseName: "IP65 Waterproof Solar LED Pathway & Landscape Lights (Auto Dusk-to-Dawn)",
        priceRange: [22, 89],
        specHighlights: ["12H Runtime", "IP65 Weatherproof", "Warm 3000K Glow", "Zero Wiring", "Monocrystalline Panel"],
        bulletPool: [
          "High-efficiency monocrystalline solar panel charges in 6 hours for 12 hours of warm glow",
          "Automatic dusk-to-dawn sensor turns pathway lights on at sunset with zero electricity cost",
          "IP65 waterproof stainless steel stakes withstand rain, snow, and lawn sprinklers",
          "Crystal-patterned glass lenses cast an elegant starburst light pattern along walkways",
          "Tool-free push-in installation takes less than 2 minutes along driveways and flower beds",
        ],
        material: "Stainless Steel & Ribbed Glass",
        weightRange: [24, 65],
      },
    ],
    variants: ["8-Pack Pathway", "12-Pack Pathway", "48ft Outdoor String Lights", "Motion Floodlight 2-Pack", "Deck Step Lights 16-Pack"],
    colors: ["Warm White 3000K", "Daylight White", "Bronze Housing", "Matte Black"],
    images: [
      u("1513506003901-1e6a229e2d15"),
      u("1558002038-1055907df827"),
      u("1416879595882-3373a0480b5b"),
    ],
    count: 42,
  },

  // ==================== TOYS & GAMES ====================
  {
    category: "Toys & Games",
    categorySlug: "toys",
    subcategory: "Building & Construction",
    brands: ["LEGO", "MAGNA-TILES", "Mega Construx", "K'NEX", "PicassoTiles", "Ravensburger"],
    templates: [
      {
        baseName: "Creative Architecture & Engineering Interlocking Building Brick Set",
        priceRange: [19, 169],
        specHighlights: ["850+ Precision Pieces", "Ages 8+", "Step-by-Step Guide", "STEM Learning", "Display Stand Included"],
        bulletPool: [
          "Over 850 precision-molded bricks snap together firmly for rewarding, intricate builds",
          "Boosts spatial reasoning, creative problem solving, and screen-free family bonding",
          "Full-color illustrated instruction booklet guides builders cleanly through every stage",
          "Compatible with all major standard building block brands for endless custom creations",
          "Non-toxic, ASTM-certified ABS plastic with smooth rounded edges built to last years",
        ],
        material: "Non-Toxic Precision ABS",
        weightRange: [18, 65],
      },
    ],
    variants: ["500-Piece Starter", "1,000-Piece Collector", "Magnetic Tiles 100-Pc", "Space Shuttle Model", "Botanical Bouquet Set"],
    colors: ["Classic Multi", "Galactic", "Botanical", "Architectural White"],
    images: [
      u("1587654780291-39c9404d746b"),
      u("1558060370-d644479cb6f7"),
      u("1566576912321-d58ddd7a6088"),
    ],
    count: 55,
  },
  {
    category: "Toys & Games",
    categorySlug: "toys",
    subcategory: "Board & Strategy Games",
    brands: ["Catan Studio", "Hasbro", "Ravensburger", "Stonemaier", "Days of Wonder", "Exploding Kittens"],
    templates: [
      {
        baseName: "Award-Winning Family Strategy Board Game for Game Night (2–6 Players)",
        priceRange: [16, 68],
        specHighlights: ["2–6 Players", "45 Min Playtime", "Ages 8+", "High Replayability", "Thick Linen Cards"],
        bulletPool: [
          "Easy to learn in 5 minutes with deep strategic choices that keep every game night exciting",
          "Modular board tiles ensure no two matches ever play out the exact same way",
          "Premium linen-finish cards, sculpted player tokens, and sturdy organizer insert included",
          "Engages kids, teens, and adults equally for 45–60 minutes of screen-free laughter",
          "Winner of international tabletop design awards with expansion packs widely available",
        ],
        material: "Heavyweight Linen Chipboard & Wood Tokens",
        weightRange: [16, 48],
      },
    ],
    variants: ["Base Edition", "5-6 Player Expansion", "Deluxe Travel Tin", "1000-Piece Art Puzzle", "Cooperative Mystery"],
    colors: ["Collector Box", "Classic Edition", "Travel Edition"],
    images: [
      u("1610890716171-6b1bb98ffd09"),
      u("1632501641765-e568d28b0015"),
      u("1558060370-d644479cb6f7"),
    ],
    count: 50,
  },
  {
    category: "Toys & Games",
    categorySlug: "toys",
    subcategory: "STEM & Robotics",
    brands: ["Snap Circuits", "Sphero", "National Geographic", "Osmo", "Thames & Kosmos", "Makeblock"],
    templates: [
      {
        baseName: "Programmable STEM Robotics & Electronics Discovery Kit for Kids & Teens",
        priceRange: [24, 159],
        specHighlights: ["100+ Projects", "No Soldering Needed", "App Coding Ready", "Ages 8–14", "Illustrated Manual"],
        bulletPool: [
          "Color-coded snap-together sensors, motors, and circuits teach real engineering principles",
          "Supports beginner drag-and-drop block coding as well as Python as skills grow",
          "Includes over 100 guided experiments from solar rovers to light-sensing alarms",
          "Zero soldering or sharp tools required—safe, self-contained battery power module",
          "Encourages hands-on curiosity in physics, coding, and mechanical problem solving",
        ],
        material: "ABS Polymer & Pre-Wired Electronic Modules",
        weightRange: [16, 44],
      },
    ],
    variants: ["Solar Robot 12-in-1", "Circuit Explorer 300", "Coding Rover Bot", "Microscope Lab Kit", "Crystal Growing Set"],
    colors: ["Cobalt Blue", "Electric Yellow", "Lab White"],
    images: [
      u("1535378917042-10a22c95931a"),
      u("1581091226825-a6a2a5aee158"),
      u("1558060370-d644479cb6f7"),
    ],
    count: 45,
  },
  {
    category: "Toys & Games",
    categorySlug: "toys",
    subcategory: "Plush & Collectibles",
    brands: ["Squishmallows", "Jellycat", "GUND", "Funko", "Melissa & Doug", "Wild Republic"],
    templates: [
      {
        baseName: "Ultra-Soft Cloud Plush Companion Pillow — Machine Washable Collectible",
        priceRange: [14, 49],
        specHighlights: ["Marshmallow-Soft Fill", "14-Inch Size", "Embroidered Details", "Machine Washable", "All Ages"],
        bulletPool: [
          "Crafted from velvety stretch spandex and cloud-like hypoallergenic polyester fill",
          "Child-safe embroidered eyes and reinforced stitching built for years of hugs",
          "Generous 14-inch huggable size doubles as a cozy bedtime, reading, or road-trip pillow",
          "Easy-care machine washable fabric bounces right back to full plush shape after drying",
          "Arrives gift-ready and certified compliant with strict US CPSIA toy safety standards",
        ],
        material: "Ultra-Soft Velour Plush",
        weightRange: [8, 22],
      },
    ],
    variants: ["12-Inch Classic", "16-Inch Jumbo", "Mini Clip 3-Pack", "Weighted Comfort 3 lb", "Collector Figure"],
    colors: ["Cream Bear", "Pastel Mint", "Sky Blue", "Lavender", "Warm Tan"],
    images: [
      u("1559454403-b8fb88521f11"),
      u("1566576912321-d58ddd7a6088"),
      u("1558060370-d644479cb6f7"),
    ],
    count: 42,
  },

  // ==================== BABY ====================
  {
    category: "Baby",
    categorySlug: "baby",
    subcategory: "Strollers & Carriers",
    brands: ["UPPAbaby", "Graco", "Chicco", "Ergobaby", "Babyzen", "Nuna", "BabyBjörn"],
    templates: [
      {
        baseName: "Lightweight One-Hand Fold Travel Stroller with UPF 50+ Canopy & Storage Basket",
        priceRange: [69, 389],
        specHighlights: ["One-Hand Fold", "All-Wheel Suspension", "UPF 50+ Canopy", "5-Point Harness", "Overhead Bin Fit"],
        bulletPool: [
          "Effortless one-hand gravity fold collapses compactly to stand upright in 2 seconds",
          "All-wheel spring suspension and lockable swivel wheels glide smoothly over cobblestones",
          "Extendable UPF 50+ sun canopy with peek-a-boo mesh window keeps baby shaded and cool",
          "Multi-position reclining seat and padded 5-point harness grow from infant to 50 lbs",
          "Spacious under-seat storage basket holds diaper bags, blankets, and shopping essentials",
        ],
        material: "Aircraft Aluminum & Breathable Mélange Fabric",
        weightRange: [190, 320],
      },
    ],
    variants: ["Compact Travel", "All-Terrain Jogger", "Ergonomic Mesh Carrier", "Double Stroller", "Car Seat Travel System"],
    colors: ["Charcoal Mélange", "Heather Gray", "Midnight Navy", "Warm Taupe"],
    images: [
      u("1519689680058-324335c77eba"),
      u("1522771930-78848d9293e8"),
      u("1555252333-9f8e92e65df9"),
    ],
    count: 48,
  },
  {
    category: "Baby",
    categorySlug: "baby",
    subcategory: "Baby Monitors",
    brands: ["Nanit", "Infant Optics", "VTech", "eufy Baby", "Owlet", "HelloBaby"],
    templates: [
      {
        baseName: "HD 1080p Pan-Tilt Video Baby Monitor with 5-Inch Screen & Night Vision",
        priceRange: [49, 249],
        specHighlights: ["Hack-Proof FHSS", "5\" 1080p Display", "Remote Pan & Zoom", "Temp Sensor", "24H Battery"],
        bulletPool: [
          "Zero-Wi-Fi encrypted 2.4GHz FHSS connection guarantees 100% private, lag-free video",
          "Crisp 5-inch IPS parent display with invisible infrared night vision won't disturb sleep",
          "Remote 355-degree pan, 110-degree tilt, and 4x zoom let you scan the entire crib",
          "Built-in room temperature alerts, soothing lullabies, and crystal-clear two-way talkback",
          "Smart VOX sound-activation mode extends battery life up to 24 hours between charges",
        ],
        material: "Baby-Safe Matte ABS",
        weightRange: [14, 28],
      },
    ],
    variants: ["Single Camera 5\"", "Split-Screen 2-Camera", "Smart Breathing Wear", "Portable Sound Machine"],
    colors: ["Soft White", "Cloud Gray"],
    images: [
      u("1558002038-1055907df827"),
      u("1519689680058-324335c77eba"),
      u("1522771930-78848d9293e8"),
    ],
    count: 42,
  },
  {
    category: "Baby",
    categorySlug: "baby",
    subcategory: "Feeding & Bottles",
    brands: ["Philips Avent", "Dr. Brown's", "Comotomo", "Baby Brezza", "Munchkin", "Bumkins"],
    templates: [
      {
        baseName: "Anti-Colic Silicone Baby Bottle & Steam Sterilizer Starter Gift Set",
        priceRange: [18, 129],
        specHighlights: ["100% BPA-Free", "Anti-Colic Vent", "Soft Silicone", "Dishwasher Safe", "Newborn+"],
        bulletPool: [
          "Clinically proven internal vent system reduces air ingestion to help prevent colic and gas",
          "Ultra-soft medical-grade silicone mimics natural feeding for easy bottle transitions",
          "Wide-neck design allows effortless hand-washing without needing specialized brushes",
          "Heat-resistant up to 350°F for boiling, microwave steam sterilizing, and dishwashers",
          "Complete newborn registry set includes bottles, slow/medium nipples, and pacifiers",
        ],
        material: "Medical-Grade Silicone & BPA-Free Polypropylene",
        weightRange: [10, 38],
      },
    ],
    variants: ["4-Pack 5 oz", "6-Pack 9 oz", "Bottle Warmer Fast", "Silicone Suction Plate Set", "Steam Sterilizer & Dryer"],
    colors: ["Clear / Mint", "Soft Pink", "Sky Blue", "Warm Neutral"],
    images: [
      u("1519689680058-324335c77eba"),
      u("1555252333-9f8e92e65df9"),
      u("1522771930-78848d9293e8"),
    ],
    count: 42,
  },
  {
    category: "Baby",
    categorySlug: "baby",
    subcategory: "Nursery Essentials",
    brands: ["Hatch", "Newton Baby", "Burt's Bees Baby", "Halo", "Ubbi", "Skip Hop"],
    templates: [
      {
        baseName: "Organic Cotton Swaddle Blanket & Nursery White Noise Sleep Bundle",
        priceRange: [22, 139],
        specHighlights: ["GOTS Organic Cotton", "Ultra-Breathable", "Hypoallergenic", "Machine Washable", "Gift Ready"],
        bulletPool: [
          "100% GOTS-certified organic muslin cotton keeps newborns cozy without overheating",
          "Generous 47x47-inch size works as a swaddle, nursing cover, stroller shade, or play mat",
          "Pre-washed for cloud-like softness right out of the package and gets softer every cycle",
          "Gentle neutral prints and earth tones complement any modern nursery theme",
          "Free from synthetic dyes and harsh softeners for delicate newborn skin",
        ],
        material: "100% Organic Cotton Muslin",
        weightRange: [12, 36],
      },
    ],
    variants: ["4-Pack Swaddles", "Sleep Sack Wearable", "Smart Nightlight & Sound", "Steel Diaper Pail", "Play Gym Activity Mat"],
    colors: ["Oatmeal / Sage", "Cloud White", "Starry Gray", "Soft Terracotta"],
    images: [
      u("1522771930-78848d9293e8"),
      u("1555252333-9f8e92e65df9"),
      u("1519689680058-324335c77eba"),
    ],
    count: 42,
  },

  // ==================== PET SUPPLIES ====================
  {
    category: "Pet Supplies",
    categorySlug: "pet-supplies",
    subcategory: "Dog Beds & Harnesses",
    brands: ["Bedsure Pet", "Furhaven", "Ruffwear", "KONG", "Chuckit!", "Kurgo"],
    templates: [
      {
        baseName: "Orthopedic Memory Foam Dog Bed with Waterproof Liner & Washable Cover",
        priceRange: [24, 119],
        specHighlights: ["Egg-Crate Foam", "Waterproof Liner", "Machine Washable", "Non-Slip Bottom", "Bolster Pillows"],
        bulletPool: [
          "High-density orthopedic egg-crate foam cushions aching joints and hips for senior dogs",
          "3-sided cushioned bolster rim provides cozy head and neck support for curl-up sleepers",
          "Internal waterproof liner shields the foam core from accidents, wet paws, and spills",
          "Hidden L-shaped zipper lets you remove the plush flannel cover for quick machine washing",
          "Non-skid dotted bottom keeps the bed firmly anchored on hardwood and tile floors",
        ],
        material: "CertiPUR-US Memory Foam & Plush Fleece",
        weightRange: [45, 130],
      },
    ],
    variants: ["Medium (Up to 45 lbs)", "Large (Up to 75 lbs)", "XL Jumbo (100+ lbs)", "No-Pull Reflective Harness", "Retractable 16ft Leash"],
    colors: ["Charcoal Gray", "Warm Taupe", "Navy Blue", "Espresso Brown"],
    images: [
      u("1583511655857-d19b40a7a54e"),
      u("1587300003388-59208cc962cb"),
      u("1548199973-03cce0bbc87b"),
    ],
    count: 52,
  },
  {
    category: "Pet Supplies",
    categorySlug: "pet-supplies",
    subcategory: "Cat Trees & Toys",
    brands: ["FEANDREA", "Catit", "SmartyKat", "PetFusion", "Frisco", "Litter-Robot"],
    templates: [
      {
        baseName: "Multi-Level Plush Cat Tree Tower with Sisal Scratching Posts & Cozy Condo",
        priceRange: [29, 169],
        specHighlights: ["56-Inch Tall", "Natural Sisal Posts", "Padded Perch", "Anti-Tip Kit", "Easy 20-Min Setup"],
        bulletPool: [
          "Natural sisal-wrapped scratching posts satisfy climbing instincts and save your sofa",
          "Padded top lookout perch and enclosed hideaway condo let cats nap or survey the room",
          "Reinforced weighted base with wall anti-tip strap stays rock-solid for multiple cats",
          "Soft faux-fur platforms and dangling pompoms provide hours of interactive enrichment",
          "Includes all numbered hardware, hex wrench, and clear illustrated assembly instructions",
        ],
        material: "CARB-Certified Wood, Plush & Natural Sisal",
        weightRange: [120, 360],
      },
    ],
    variants: ["56-Inch Multi-Level", "38-Inch Compact", "Interactive Laser Toy", "Sisal Scratcher Lounge", "Window Hammock Perch"],
    colors: ["Smoky Gray", "Light Beige", "Cream White", "Charcoal"],
    images: [
      u("1514888286974-6c03e2ca1dba"),
      u("1573865526739-10659fec78a5"),
      u("1545249390-6bdfa286032f"),
    ],
    count: 45,
  },
  {
    category: "Pet Supplies",
    categorySlug: "pet-supplies",
    subcategory: "Automatic Feeders",
    brands: ["PETLIBRO", "WOPET", "Catit", "SureFeed", "PetSafe", "Veken"],
    templates: [
      {
        baseName: "Smart Wi-Fi Automatic Pet Feeder with Stainless Bowl & Portion Scheduler",
        priceRange: [34, 139],
        specHighlights: ["4L Airtight Hopper", "Up to 10 Meals/Day", "Voice Recorder", "Dual Power Backup", "Anti-Clog Rotor"],
        bulletPool: [
          "Schedule 1 to 10 precise portion-controlled meals daily from your smartphone anywhere",
          "Triple-seal desiccant bag and locking lid keep kibble crunchy and pest-free for weeks",
          "Food-grade 304 stainless steel bowl removes cleanly for hygienic dishwasher cleaning",
          "Record a familiar 10-second mealtime voice message that plays when food dispenses",
          "Dual USB-C wall power plus battery backup ensures pets never miss a meal in outages",
        ],
        material: "BPA-Free ABS & 304 Stainless Steel",
        weightRange: [32, 68],
      },
    ],
    variants: ["4L Smart Wi-Fi", "5L Dual-Bowl", "Stainless Water Fountain 3L", "Camera Pet Feeder 1080p", "Slow-Feeder Bowl"],
    colors: ["Pearl White", "Matte Black", "Brushed Steel"],
    images: [
      u("1583511655857-d19b40a7a54e"),
      u("1514888286974-6c03e2ca1dba"),
      u("1587300003388-59208cc962cb"),
    ],
    count: 42,
  },
  {
    category: "Pet Supplies",
    categorySlug: "pet-supplies",
    subcategory: "Pet Grooming",
    brands: ["FURminator", "Oneisall", "Wahl Pet", "Earthbath", "Burt's Bees Pet", "Hertzko"],
    templates: [
      {
        baseName: "Low-Noise Pet Grooming Vacuum & Deshedding Clipper Kit (7 Attachments)",
        priceRange: [19, 139],
        specHighlights: ["99% Hair Capture", "50dB Quiet Motor", "2L Dust Cup", "6 Guide Combs", "Self-Cleaning Brush"],
        bulletPool: [
          "Simultaneously brushes, trims, and vacuums up to 99% of loose fur straight into the bin",
          "Pet-friendly low-noise 50dB motor keeps anxious dogs and cats calm during grooming",
          "Includes deshedding brush, slicker brush, electric clipper, paw trimmer, and crevice nozzle",
          "One-click hair release empties the 2L collection canister without messy fur clouds",
          "Saves hundreds on salon grooming visits while keeping your home furniture fur-free",
        ],
        material: "Stainless Blades & Durable ABS",
        weightRange: [18, 72],
      },
    ],
    variants: ["Grooming Vacuum Kit", "Deshedding Brush Large", "Cordless Quiet Clippers", "Oatmeal Shampoo 16oz", "LED Nail Grinder"],
    colors: ["Mint White", "Slate Gray", "Ocean Blue"],
    images: [
      u("1587300003388-59208cc962cb"),
      u("1548199973-03cce0bbc87b"),
      u("1583511655857-d19b40a7a54e"),
    ],
    count: 42,
  },

  // ==================== OFFICE & STATIONERY ====================
  {
    category: "Office & Stationery",
    categorySlug: "office",
    subcategory: "Ergonomic Chairs",
    brands: ["Branch", "SIHOO", "Steelcase Style", "HON", "Herman Style", "FlexiSpot", "Gabrylly"],
    templates: [
      {
        baseName: "Ergonomic High-Back Mesh Office Chair with Dynamic Lumbar Support & 3D Armrests",
        priceRange: [129, 449],
        specHighlights: ["Breathable Mesh", "Adaptive Lumbar", "135° Recline Lock", "300 lb Capacity", "Quiet PU Casters"],
        bulletPool: [
          "Auto-adaptive split lumbar backrest flexes with your spine for zero-ache 8-hour workdays",
          "High-elastic breathable mesh keeps air flowing so you stay cool during summer sprints",
          "3D padded armrests, adjustable headrest, and 135-degree tilt lock tailor to your posture",
          "BIFMA-certified Class-4 gas lift and heavy-duty aluminum base safely support up to 300 lbs",
          "Smooth-rolling polyurethane casters glide silently without scratching hardwood floors",
        ],
        material: "Elastomer Breathable Mesh & Cast Aluminum",
        weightRange: [380, 560],
      },
    ],
    variants: ["Standard Mesh", "Pro + Footrest", "Drafting Tall", "Executive Leather", "Task Chair Compact"],
    colors: ["Obsidian Black", "Fog Gray", "Navy Mesh", "Pearl White"],
    images: [
      u("1580480055273-228ff5388ef8"),
      u("1505843490538-5133c6c7d0e1"),
      u("1497032628192-86f99bcd76bc"),
    ],
    count: 50,
  },
  {
    category: "Office & Stationery",
    categorySlug: "office",
    subcategory: "Standing Desks",
    brands: ["FlexiSpot", "UPLIFT", "FEZIBO", "Vari", "Autonomous", "Jarvis Style"],
    templates: [
      {
        baseName: "Dual-Motor Electric Height-Adjustable Standing Desk with 4 Memory Presets",
        priceRange: [169, 549],
        specHighlights: ["Dual Whisper Motors", "28\"–48\" Height Range", "4 Memory Presets", "Anti-Collision", "Cable Tray Included"],
        bulletPool: [
          "Quiet dual-motor steel lift columns raise and lower smoothly at under 45dB with 275-lb capacity",
          "4-preset LED memory keypad transitions between sitting and standing heights in one tap",
          "Smart anti-collision sensor automatically stops and reverses if it contacts an obstacle",
          "Scratch-resistant laminated desktop with integrated cable grommets keeps wires invisible",
          "Includes under-desk cable management tray, headphone hook, and leveling floor glides",
        ],
        material: "Powder-Coated Steel & Solid Laminate Top",
        weightRange: [480, 780],
      },
    ],
    variants: ["48 x 24 Inch", "55 x 28 Inch", "60 x 30 Inch Pro", "L-Shaped Corner", "Desktop Riser Converter"],
    colors: ["Walnut / Black Frame", "Bamboo / White", "All Matte Black", "Rustic Oak"],
    images: [
      u("1497032628192-86f99bcd76bc"),
      u("1518455027359-f3f8164ba6bd"),
      u("1593062096033-9a26b09da705"),
    ],
    count: 48,
  },
  {
    category: "Office & Stationery",
    categorySlug: "office",
    subcategory: "Desk Organizers",
    brands: ["Grovemade Style", "SimpleHouseware", "Orbitkey", "YAMAZAKI", "mDesign", "Anker"],
    templates: [
      {
        baseName: "Minimalist Walnut & Felt Desk Shelf Monitor Riser with Storage Drawer",
        priceRange: [22, 129],
        specHighlights: ["Ergonomic Eye Level", "Dual Monitor Fit", "Felt Drawer Liner", "Cable Routing", "Solid Wood"],
        bulletPool: [
          "Elevates your monitor 4.3 inches to an ergonomic viewing angle that relieves neck tension",
          "Under-shelf clearance neatly stows full-size keyboards, notebooks, and laptops out of sight",
          "Built-in wool-felt lined drawer protects glasses, pens, AirPods, and SSDs from scratches",
          "Hand-finished walnut veneer with sturdy powder-coated steel legs supports up to 80 lbs",
          "Instant zero-tool setup transforms cluttered desks into a calm, focused studio workspace",
        ],
        material: "American Walnut Veneer & Wool Felt",
        weightRange: [35, 95],
      },
    ],
    variants: ["Single Monitor 24\"", "Dual Monitor 44\"", "Vegan Leather Desk Mat", "Mesh File Organizer 5-Tier", "Under-Desk Cable Tray"],
    colors: ["Walnut / Black", "Natural Oak", "Matte Black", "Warm Gray"],
    images: [
      u("1593062096033-9a26b09da705"),
      u("1518455027359-f3f8164ba6bd"),
      u("1497032628192-86f99bcd76bc"),
    ],
    count: 48,
  },
  {
    category: "Office & Stationery",
    categorySlug: "office",
    subcategory: "Notebooks & Planners",
    brands: ["Moleskine", "Leuchtturm1917", "Pilot", "Sharpie", "Rocketbook", "Clever Fox", "Muji Style"],
    templates: [
      {
        baseName: "Hardcover 120gsm Thick Paper Lay-Flat Journal & Fine Gel Pen Bundle",
        priceRange: [12, 44],
        specHighlights: ["120gsm No-Bleed Paper", "Lay-Flat Binding", "Numbered Pages", "2 Ribbon Bookmarks", "Back Pocket"],
        bulletPool: [
          "Ultra-thick 120gsm acid-free ivory paper prevents fountain pen bleed-through and ghosting",
          "Thread-bound lay-flat spine stays wide open at 180 degrees for comfortable writing",
          "Includes 200 numbered pages, table of contents, elastic closure, and expandable pocket",
          "Vegan leather hardcover resists scuffs and moisture in backpacks and briefcases",
          "Paired with 0.5mm quick-dry smudge-free gel pens for crisp notes and daily planning",
        ],
        material: "Vegan Leather Cover & 120gsm Ivory Paper",
        weightRange: [10, 26],
      },
    ],
    variants: ["A5 Dotted Grid", "A5 Ruled Lined", "Weekly Productivity Planner", "12-Pack Gel Pens 0.5mm", "Smart Reusable Notebook"],
    colors: ["Midnight Black", "Forest Green", "Navy Blue", "Burgundy", "Sandstone"],
    images: [
      u("1517842645767-c639042777db"),
      u("1455390582262-044cdead277a"),
      u("1531346878377-a5be20888e57"),
    ],
    count: 50,
  },
];

// Deterministic PRNG (Mulberry32) so all 3,200+ products have stable IDs, prices & ratings
function createRng(seed: number) {
  let a = seed >>> 0;
  return function next(): number {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 72);
}

function formatBoughtPastMonth(reviewCount: number, rand: () => number): string {
  const factor = Math.floor(reviewCount * (0.08 + rand() * 0.14));
  if (factor >= 10000) return "10K+ bought in past month";
  if (factor >= 5000) return "5K+ bought in past month";
  if (factor >= 2000) return "2K+ bought in past month";
  if (factor >= 1000) return "1K+ bought in past month";
  if (factor >= 500) return "500+ bought in past month";
  if (factor >= 200) return "200+ bought in past month";
  if (factor >= 100) return "100+ bought in past month";
  return "50+ bought in past month";
}

function generateAsin(index: number, catCode: string): string {
  const num = (100000 + index * 37).toString(36).toUpperCase().padStart(5, "0");
  return `B0${catCode.toUpperCase().slice(0, 2)}${num}${String(index % 10)}`;
}

let cachedCatalog: Product[] | null = null;

export function generateCatalog(): Product[] {
  if (cachedCatalog) return cachedCatalog;

  const rng = createRng(20251221);
  const products: Product[] = [];
  const imageRotation = new Map<string, number>();
  let globalIndex = 1;

  for (const bp of BLUEPRINTS) {
    for (let i = 0; i < bp.count; i++) {
      const tpl = bp.templates[i % bp.templates.length];
      const brand = bp.brands[Math.floor(rng() * bp.brands.length)];
      const variant = bp.variants[Math.floor(rng() * bp.variants.length)];
      const color = bp.colors[Math.floor(rng() * bp.colors.length)];

      // Pick 2 distinct spec highlights for authentic Amazon title density
      const h1Idx = Math.floor(rng() * tpl.specHighlights.length);
      const h2Idx = (h1Idx + 1 + Math.floor(rng() * (tpl.specHighlights.length - 1))) % tpl.specHighlights.length;
      const highlightStr = `${tpl.specHighlights[h1Idx]}, ${tpl.specHighlights[h2Idx]}`;

      const modelCode = `${brand.replace(/[^A-Z]/gi, "").slice(0, 2).toUpperCase()}-${100 + ((globalIndex * 17) % 899)}${String.fromCharCode(65 + (i % 26))}`;

      const isModifierVariant =
        /^(pro|max|mini|lite|se|go|flip|charge|boom|ultra|active|classic|base|small|medium|large|x-large|wide|single|double|pair|twin|full|queen|king|standard|compact|travel|deluxe|studio|gen\s*\d|series\s*\d|mark\s|v\d|\d)/i.test(
          variant
        ) && !/(kettle|grinder|strips|flosser|pillow|comforter|mirror|rug|candle|shelves|organizer|bins|rack|tower|cream|sunscreen|cleanser|oil|mask|wand|iron|blush|spray|brush|mascara|scrub|salts|box|spinner|duffel|sling|pack|hoodie|mat|bands|kettlebell|bar|bag|headlamp|stove|poles|lock|headlight|pump|mount|tumbler|growler|mug|lamp|panels|rope|peptides|probiotic|filter|massager|roller|sander|saw|level|controller|deadbolt|finder|measure|faucet|system|attachment|umbrella|bench|griddle|thermometer|hose|shears|planter|garden|tiles|model|puzzle|mystery|robot|explorer|bot|kit|figure|carrier|jogger|machine|warmer|plate|sterilizer|swaddles|sack|pail|harness|leash|toy|lounge|perch|fountain|bowl|clippers|shampoo|grinder|chair|converter|riser|tray|planner|pens|notebook)/i.test(
          variant
        );

      const name = isModifierVariant
        ? `${brand} ${variant} ${tpl.baseName} (${highlightStr}) - ${color}`
        : `${brand} ${variant} — ${bp.subcategory} (${highlightStr}) - ${color}`;
      const id = generateAsin(globalIndex, bp.categorySlug);
      const slug = `${slugify(`${brand}-${variant}-${bp.subcategory}`)}-${id.toLowerCase()}`;

      // Realistic Amazon ".99" or ".95" pricing
      const [minP, maxP] = tpl.priceRange;
      const rawPrice = minP + rng() * (maxP - minP);
      const cents = rng() > 0.35 ? 0.99 : 0.95;
      const price = Math.max(9.99, Math.floor(rawPrice) + cents);

      // ~22% on deal / discount
      const isDeal = rng() < 0.22;
      const discountPercent = isDeal
        ? Math.floor(15 + rng() * 36) // 15% - 50% off
        : rng() < 0.25
        ? Math.floor(5 + rng() * 14) // subtle list price savings
        : 0;

      const originalPrice =
        discountPercent > 0
          ? Number((Math.ceil(price / (1 - discountPercent / 100)) - 0.01).toFixed(2))
          : null;

      // Realistic ratings skewed between 3.9 and 5.0
      const ratingRaw = 3.8 + rng() * 1.15;
      const rating = Number(Math.min(5.0, ratingRaw).toFixed(1));

      // Log-skewed review count (some mega hits, plenty of mid-tier)
      const reviewBase = Math.pow(rng(), 2.2) * 32000;
      const reviewCount = Math.max(24, Math.floor(reviewBase + 40));

      const isBestSeller = rating >= 4.6 && reviewCount >= 2200 && rng() < 0.35;
      const isPrime = rng() < 0.88;

      const lookupKey = getImageLookupKey({
        brand,
        subcategory: bp.subcategory,
        specs: { "Style / Edition": variant },
      });
      const realPool = BRAND_IMAGE_MAP[lookupKey];

      let imageUrl: string;
      let images: string[];

      if (realPool && realPool.length > 0) {
        const rot = imageRotation.get(lookupKey) ?? 0;
        imageRotation.set(lookupKey, rot + 1);
        imageUrl = realPool[rot % realPool.length];
        images = [
          imageUrl,
          realPool[(rot + 1) % realPool.length],
          realPool[(rot + 2) % realPool.length],
        ].filter((v, idx, arr) => arr.indexOf(v) === idx);
      } else {
        const primaryImgIdx = i % bp.images.length;
        imageUrl = bp.images[primaryImgIdx];
        images = [
          imageUrl,
          bp.images[(primaryImgIdx + 1) % bp.images.length],
          bp.images[(primaryImgIdx + 2) % bp.images.length],
        ];
      }

      const [minW, maxW] = tpl.weightRange;
      const weightOz = Number((minW + rng() * (maxW - minW)).toFixed(1));
      const weightLabel =
        weightOz >= 16 ? `${(weightOz / 16).toFixed(1)} lbs` : `${weightOz} oz`;

      const description = `Upgrade your everyday setup with the ${brand} ${variant} ${tpl.baseName}. Engineered with ${tpl.material.toLowerCase()} and finished in ${color}, it brings together ${highlightStr.toLowerCase()} in a dependable, thoughtfully tested design. Backed by ${brand}'s quality assurance and trusted by thousands of verified shoppers.`;

      const stock = Math.floor(8 + rng() * 180);

      products.push({
        id,
        slug,
        name,
        brand,
        category: bp.category,
        category_slug: bp.categorySlug,
        subcategory: bp.subcategory,
        price,
        original_price: originalPrice,
        discount_percent: discountPercent,
        rating,
        review_count: reviewCount,
        bought_past_month: formatBoughtPastMonth(reviewCount, rng),
        is_deal: isDeal,
        is_best_seller: isBestSeller,
        is_prime: isPrime,
        image_url: imageUrl,
        images,
        description,
        features: tpl.bulletPool,
        specs: {
          Brand: brand,
          "Model Number": modelCode,
          Department: bp.category,
          Subcategory: bp.subcategory,
          "Style / Edition": variant,
          "Color / Finish": color,
          Material: tpl.material,
          "Item Weight": weightLabel,
          ASIN: id,
          Warranty: "1-Year Limited Manufacturer Warranty",
        },
        stock,
      });

      globalIndex++;
    }
  }

  cachedCatalog = products;
  return products;
}

export function getCatalogTotalCount(): number {
  return generateCatalog().length;
}
