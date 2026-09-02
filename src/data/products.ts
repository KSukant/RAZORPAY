import { FirestoreProduct } from "@/types/product";

export type Product = FirestoreProduct;

export const PRODUCTS: FirestoreProduct[] = [
  // 1. EARBUDS
  {
    id: "prod-1",
    name: "NeuralSound AI Earbuds",
    description: "Adaptive noise cancelling earbuds with real-time AI audio translation and voice optimization.",
    category: "Audio",
    price: 179,
    priceINR: 14999,
    exchangeRate: 87.5,
    brand: "NeuralSound",
    productType: "earbuds",
    warranty: "1 Year Limited Warranty",
    image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1572536147248-ac59a8abfa4b?w=600&auto=format&fit=crop&q=80"
    ],
    features: ["Real-time AI Translation", "Active Noise Cancellation", "36h Battery Life", "Spatial Audio"],
    stock: 45,
    specifications: {
      brand: "NeuralSound",
      model: "NS-Buds Pro",
      driverSize: "11mm Dynamic",
      anc: true,
      transparencyMode: true,
      adaptiveAudio: true,
      earbudBatteryHours: 8,
      caseBatteryHours: 28,
      fastCharging: true,
      wirelessCharging: true,
      chargingConnector: "USB-C",
      numMics: 4,
      spatialAudio: true,
      headTracking: false,
      codecSupport: "AAC, SBC, LDAC",
      bluetoothVersion: "5.3",
      waterResistance: "IPX4",
      touchControls: true,
      voiceAssistant: true,
      lowLatencyMode: true,
      gamingMode: false,
      multipoint: true,
      callNoiseReduction: true,
      compatibility: "iOS, Android, macOS, Windows",
      weight: "5.4g per earbud",
      colors: "Obsidian Black, Arctic White",
    },
    intelligence: {
      aiCapabilities: [
        "Adaptive noise cancellation",
        "Environment-aware audio adjustment",
        "AI voice enhancement & isolation",
        "Real-time 40-language audio translation",
        "Context-aware listening modes"
      ],
      useCases: ["Travel", "Calls", "Remote Work", "Music", "Studying"],
      idealFor: ["Frequent travelers", "Remote workers", "Commuters", "Multilingual speakers"],
      strengths: [
        "Compact and highly portable",
        "Superior vocal clarity during voice calls",
        "Intelligent acoustic environment switching"
      ],
      limitations: [
        "Smaller battery capacity than desktop audio units",
        "In-ear form factor limits deep bass output compared to over-ear headphones"
      ],
      tags: ["audio", "portable", "AI", "calls", "travel", "noise-cancellation"],
      compatibility: ["iOS", "Android", "macOS", "Windows", "Bluetooth 5.3"],
      intelligenceLevel: "advanced"
    }
  },

  // 2. SMARTWATCH
  {
    id: "prod-2",
    name: "Aegis Vision AI Smartwatch",
    description: "Bio-metric smartwatch equipped with predictive health monitoring and automated agentic alerts.",
    category: "Wearables",
    price: 299,
    priceINR: 24999,
    exchangeRate: 87.5,
    brand: "Aegis",
    productType: "smartwatch",
    warranty: "2 Year Limited Warranty",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=600&auto=format&fit=crop&q=80"
    ],
    features: ["Predictive Vitals Engine", "AMOLED Retina Display", "Waterproof 50m", "5-Day Battery"],
    stock: 12,
    specifications: {
      brand: "Aegis",
      model: "Vision AI",
      displaySize: 1.43,
      displayType: "AMOLED",
      displayResolution: "466x466",
      refreshRate: 60,
      batteryLifeDays: 5,
      chargingType: "Magnetic Wireless",
      heartRate: true,
      spo2: true,
      ecg: true,
      bloodPressure: true,
      sleepTracking: true,
      stressMonitoring: true,
      gps: true,
      workoutModes: 120,
      stepTracking: true,
      calorieTracking: true,
      waterResistance: "5 ATM / 50m",
      bluetooth: "5.2",
      wifi: false,
      callingSupport: true,
      microphone: true,
      speaker: true,
      voiceAssistant: true,
      fallDetection: true,
      emergencySOS: true,
      compatibility: "iOS, Android",
      weight: "38g",
      colors: "Titanium Grey, Midnight Black",
    },
    intelligence: {
      aiCapabilities: [
        "Predictive cardiovascular anomaly alerts",
        "Automated stress level detection",
        "VO2 max and recovery readiness modeling",
        "Continuous HRV & SpO2 tracking",
        "Automated emergency fall detection"
      ],
      useCases: ["Fitness", "Health Tracking", "Workout Monitoring", "Daily Notifications"],
      idealFor: ["Athletes", "Health-conscious professionals", "Seniors", "Active outdoor enthusiasts"],
      strengths: [
        "Continuous 24/7 biometric tracking",
        "Real-time health anomaly warnings",
        "Durable waterproof titanium chassis"
      ],
      limitations: [
        "Requires daily/weekly charging",
        "Screen size limits complex document reading"
      ],
      tags: ["wearable", "health", "fitness", "bio-metric", "heart-rate", "AI-alerts"],
      compatibility: ["iOS", "Android", "Apple Health", "Google Fit"],
      intelligenceLevel: "premium"
    }
  },

  // 3. SMART SPEAKER
  {
    id: "prod-3",
    name: "Nexus Hub Pro AI Speaker",
    description: "Smart home neural hub featuring edge computing AI assistant and room-calibrated spatial audio.",
    category: "Smart Home",
    price: 149,
    priceINR: 12999,
    exchangeRate: 87.5,
    brand: "Nexus",
    productType: "smart_speaker",
    warranty: "1 Year Limited Warranty",
    image: "https://images.unsplash.com/photo-1543512214-318c7553f230?w=600&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1543512214-318c7553f230?w=600&auto=format&fit=crop&q=80"
    ],
    features: ["On-Device Edge AI", "Lossless Audio", "Multi-room Sync", "Zigbee / Matter Hub"],
    stock: 28,
    specifications: {
      brand: "Nexus",
      model: "Hub Pro",
      speakerType: "Full-range driver + tweeter",
      audioChannels: "2.1 Stereo",
      microphones: 6,
      farFieldVoice: true,
      voiceAssistant: "Built-in AI Assistant",
      aiCapabilities: "On-device edge AI, local processing",
      roomCalibration: true,
      multiRoomAudio: true,
      bluetooth: true,
      wifi: true,
      smartHomeCompat: "Matter, Zigbee, HomeKit, Google Home",
      streamingServices: "Spotify, Apple Music, YouTube Music",
      display: false,
      powerSource: "AC Adapter",
      weight: "820g",
      colors: "Slate Grey, Sand",
    },
    intelligence: {
      aiCapabilities: [
        "On-device zero-latency voice recognition",
        "Automated smart home scene routines",
        "Acoustic room calibration for spatial sound",
        "Multi-person voice ID identification",
        "Local private AI prompt processing"
      ],
      useCases: ["Home Use", "Voice Assistance", "Smart Home Control", "Music Streaming"],
      idealFor: ["Smart home enthusiasts", "Families", "Voice assistant users", "Audiophiles"],
      strengths: [
        "Privacy-first local processing",
        "Omnidirectional room-filling audio",
        "Universal smart home protocol support (Matter/Zigbee)"
      ],
      limitations: [
        "Requires constant wall power connection",
        "Not portable for outdoor use"
      ],
      tags: ["smart-home", "speaker", "voice-assistant", "edge-computing", "home"],
      compatibility: ["Apple HomeKit", "Google Home", "Matter", "Zigbee", "Wi-Fi 6E"],
      intelligenceLevel: "basic"
    }
  },

  // 4. SMART GLASSES
  {
    id: "prod-4",
    name: "Clarity AI Smart Glasses",
    description: "Lightweight augmented reality glasses with voice-activated contextual AI overlay.",
    category: "Wearables",
    price: 499,
    priceINR: 43663,
    exchangeRate: 87.5,
    brand: "Clarity",
    productType: "smart_glasses",
    warranty: "1 Year Limited Warranty",
    image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&auto=format&fit=crop&q=80"
    ],
    features: ["Micro-LED Display", "Voice & Gesture Control", "Ultra Light 48g", "Prescription Ready"],
    stock: 8,
    specifications: {
      brand: "Clarity",
      model: "AI Vision",
      displayType: "Micro-LED Waveguide",
      fieldOfView: "30°",
      resolution: "1280x720 per eye",
      camera: true,
      cameraResolution: "12MP",
      speakers: true,
      microphones: 3,
      voiceAssistant: true,
      aiAssistant: true,
      navigation: true,
      arFeatures: "Object recognition, HUD overlay, translation",
      gestureControl: true,
      bluetooth: "5.2",
      wifi: true,
      batteryLifeHours: 4,
      charging: "USB-C, magnetic case",
      waterResistance: "IPX2",
      compatibility: "iOS, Android",
      weight: "48g",
      colors: "Matte Black, Champagne",
    },
    intelligence: {
      aiCapabilities: [
        "Real-time object recognition & visual HUD",
        "Contextual heads-up turn-by-turn navigation",
        "Hands-free voice & gesture interface",
        "Instant document & sign translation",
        "AI facial memo recognition"
      ],
      useCases: ["AR Navigation", "Hands-Free Video", "Field Work", "Travel", "Remote Support"],
      idealFor: ["Tech pioneers", "Field technicians", "Travelers", "Hands-free workers"],
      strengths: [
        "Ultra lightweight 48g ergonomic frame",
        "Discreet heads-up information display",
        "Hands-free visual assistance"
      ],
      limitations: [
        "4-hour active display battery life",
        "Requires prescription lens insert for vision correction"
      ],
      tags: ["ar", "smart-glasses", "visual-ai", "hands-free", "navigation"],
      compatibility: ["iOS", "Android", "Bluetooth 5.2", "WiFi"],
      intelligenceLevel: "premium"
    }
  },

  // 5. SMART RING
  {
    id: "prod-5",
    name: "Aura Ring Health Tracker",
    description: "Sleek titanium smart ring analyzing sleep cycles, stress response, and recovery readiness.",
    category: "Wearables",
    price: 239,
    priceINR: 19999,
    exchangeRate: 87.5,
    brand: "Aura",
    productType: "smart_ring",
    warranty: "1 Year Limited Warranty",
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&auto=format&fit=crop&q=80"
    ],
    features: ["Titanium Shell", "NFC Touch Pay", "Sleep & HRV Analysis", "7-Day Battery"],
    stock: 19,
    specifications: {
      brand: "Aura",
      model: "Ring Health Tracker",
      heartRate: true,
      hrv: true,
      spo2: true,
      sleepTracking: true,
      sleepStages: true,
      bodyTemperature: true,
      recoveryScore: true,
      readinessScore: true,
      activityTracking: true,
      stressTracking: true,
      batteryLifeDays: 7,
      chargingType: "USB-C Dock",
      waterResistance: "10 ATM",
      compatibility: "iOS, Android",
      ringSizes: "5-13 (US)",
      weight: "3-5g depending on size",
      colors: "Titanium Silver, Matte Black",
    },
    intelligence: {
      aiCapabilities: [
        "Continuous body temperature anomaly detection",
        "Sleep stage classification (REM, Deep, Light)",
        "Daily readiness & recovery score calculation",
        "Circadian rhythm optimization advice",
        "Passive stress response tracking"
      ],
      useCases: ["Sleep Tracking", "Health Tracking", "Recovery Optimization", "Passive Biometrics"],
      idealFor: ["Biohackers", "Light sleepers", "Executives", "Minimalist wearable fans"],
      strengths: [
        "Screen-free minimalist design",
        "Unobtrusive 24/7 wearability",
        "7-day extended battery life"
      ],
      limitations: [
        "No visual screen display for real-time app notifications",
        "Manual sizing kit required before purchase"
      ],
      tags: ["ring", "sleep", "recovery", "health", "passive-tracking", "wearables"],
      compatibility: ["iOS", "Android", "Apple Health", "Google Health Connect"],
      intelligenceLevel: "advanced"
    }
  },

  // 6. LAPTOP
  {
    id: "prod-6",
    name: "CyberDeck Portable Workstation",
    description: "Compact dual-screen AI creator deck designed for mobile developers and prompt engineers.",
    category: "Computers",
    price: 959,
    priceINR: 79999,
    exchangeRate: 87.5,
    brand: "CyberDeck",
    productType: "laptop",
    warranty: "2 Year Limited Warranty",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&auto=format&fit=crop&q=80"
    ],
    features: ["Dual OLED Touchscreen", "Neural NPU Accelerator", "32GB Unified Memory", "Magnesium Alloy"],
    stock: 5,
    specifications: {
      brand: "CyberDeck",
      model: "Portable Workstation",
      processor: "Custom ARM AI SoC",
      cpuGeneration: "Gen 3",
      gpu: "32-TOPS NPU + Integrated GPU",
      ramGB: 32,
      ramType: "LPDDR5X Unified Memory",
      maxRamGB: 32,
      storageGB: 1024,
      storageType: "NVMe SSD",
      displaySize: 14,
      displayType: "Dual OLED Touchscreen",
      resolution: "2880x1800",
      refreshRate: 90,
      brightness: "500 nits",
      batteryCapacity: "80Wh",
      batteryLifeHours: 10,
      charging: "100W USB-C PD",
      os: "Linux / Windows 11 AI",
      wifi: "Wi-Fi 6E",
      bluetooth: "5.3",
      usbPorts: "2x USB-C, 1x USB-A",
      hdmi: true,
      webcam: "1080p IR",
      keyboardType: "Backlit mechanical-membrane hybrid",
      backlitKeyboard: true,
      fingerprintSensor: true,
      weight: "1.4kg",
      dimensions: "310 x 220 x 16mm",
      colors: "Magnesium Alloy Grey",
    },
    intelligence: {
      aiCapabilities: [
        "Local LLM execution & model fine-tuning",
        "Hardware-accelerated NPU code generation",
        "Dual-screen multi-agent workspace routing",
        "Real-time code refactoring & debugging",
        "Offline AI prompt processing"
      ],
      useCases: ["AI Productivity", "Remote Work", "Software Development", "AI Engineering", "Content Creation"],
      idealFor: ["AI engineers", "Software developers", "Prompt engineers", "Power users"],
      strengths: [
        "High-performance 32 TOPS NPU processor",
        "Dual OLED touchscreen multi-tasking workspace",
        "Complete offline local model execution capability"
      ],
      limitations: [
        "Higher price point than basic mobile gadgets",
        "Heavier form factor (1.4kg) than handheld wearables"
      ],
      tags: ["workstation", "computers", "ai-productivity", "npu", "coding", "local-llm"],
      compatibility: ["Linux", "Windows 11 AI", "Python 3.12", "PyTorch", "Ollama"],
      intelligenceLevel: "premium"
    }
  },

  // 7. SMARTPHONE
  {
    id: "prod-7",
    name: "Apex Phone 16 Pro",
    description: "Flagship AI smartphone featuring 3nm neural chip, quad-camera system, and satellite connectivity.",
    category: "Mobile Devices",
    price: 1079,
    priceINR: 89999,
    exchangeRate: 87.5,
    brand: "Apex",
    productType: "smartphone",
    warranty: "1 Year Manufacturer Warranty",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=600&auto=format&fit=crop&q=80"
    ],
    features: ["A18 Pro 3nm Chip", "12GB RAM / 512GB Storage", "48MP Quad-Camera", "Satellite SOS & 5G"],
    stock: 25,
    specifications: {
      brand: "Apex",
      model: "Phone 16 Pro",
      displaySize: 6.7,
      displayType: "Super Retina XDR OLED",
      displayResolution: "2796x1290",
      refreshRate: 120,
      processor: "A18 Pro Bionic",
      chipset: "3nm Neural Engine",
      ramGB: 12,
      storageGB: 512,
      expandableStorage: false,
      rearCamera: "48MP Main + 48MP UltraWide + 12MP Telephoto",
      frontCamera: "12MP TrueDepth",
      videoRecording: "4K at 120 fps Dolby Vision",
      batteryCapacity: 4400,
      chargingSpeed: "45W Fast Charge",
      wirelessCharging: true,
      os: "iOS / Android Pro",
      osVersion: "Version 18",
      has5G: true,
      wifi: "Wi-Fi 7",
      bluetoothVersion: "5.4",
      nfc: true,
      simType: "Dual eSIM / Physical SIM",
      numSims: 2,
      fingerprintSensor: true,
      faceUnlock: true,
      waterResistance: "IP68 (6m up to 30 mins)",
      weight: "221g",
      dimensions: "163 x 77.6 x 8.25 mm",
      colors: "Natural Titanium, Desert Titanium",
      warranty: "1 Year Warranty",
    },
    intelligence: {
      aiCapabilities: [
        "Real-time photo AI semantic segmentation",
        "On-device writing assistant & summarization",
        "Live voice call translation & transcribing",
        "Generative visual eraser",
        "Proactive intelligence assistant"
      ],
      useCases: ["Mobile Photography", "5G Streaming", "AI Productivity", "Gaming", "Business"],
      idealFor: ["Power users", "Content creators", "Business executives", "Tech enthusiasts"],
      strengths: [
        "Industry-leading 3nm NPU performance",
        "Stunning 120Hz ProMotion OLED display",
        "Versatile 48MP triple camera system"
      ],
      limitations: [
        "No micro-SD expandable memory slot",
        "Premium price investment"
      ],
      tags: ["smartphone", "mobile", "5g", "flagship", "camera", "ai-phone"],
      compatibility: ["iOS", "Android", "Mac", "Windows"],
      intelligenceLevel: "premium"
    }
  },

  // 8. NORMAL WATCH
  {
    id: "prod-8",
    name: "Aegis Chrono Classic",
    description: "Handcrafted Swiss mechanical chronograph watch with automatic self-winding movement and sapphire glass.",
    category: "Watches",
    price: 359,
    priceINR: 29999,
    exchangeRate: 87.5,
    brand: "Aegis",
    productType: "normal_watch",
    warranty: "3 Year Heritage Warranty",
    image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=600&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=600&auto=format&fit=crop&q=80"
    ],
    features: ["Automatic Self-Winding", "Sapphire Crystal Glass", "100m Water Resistant", "Italian Leather Strap"],
    stock: 15,
    specifications: {
      brand: "Aegis",
      model: "Chrono Classic",
      watchType: "Luxury Chronograph",
      movementType: "Swiss Automatic 28,800 vph",
      dialType: "Analog Sunburst",
      caseMaterial: "316L Stainless Steel",
      caseSize: "42mm",
      strapMaterial: "Genuine Italian Leather",
      strapColor: "Chestnut Brown",
      dialColor: "Navy Blue",
      waterResistance: "10 ATM / 100m",
      glassType: "Anti-Reflective Sapphire Crystal",
      displayType: "Analog",
      analogDigital: "Analog",
      chronograph: true,
      dateDisplay: true,
      batteryType: "Self-Winding Rotor (No Battery Required)",
      batteryLife: "42-Hour Power Reserve",
      weight: "85g",
      warranty: "3 Year Heritage Warranty",
      colors: "Silver / Blue, Gold / Black",
    },
    intelligence: {
      aiCapabilities: [],
      useCases: ["Formal Wear", "Daily Elegance", "Horology Collection", "Gifting"],
      idealFor: ["Watch collectors", "Professionals", "Fashion-conscious individuals"],
      strengths: [
        "Timeless mechanical craftsmanship",
        "Scratch-proof sapphire crystal glass",
        "Battery-free automatic movement"
      ],
      limitations: [
        "No digital health sensors or smart notifications"
      ],
      tags: ["watch", "chronograph", "mechanical", "luxury", "analog"],
      compatibility: ["Independent Mechanical"],
      intelligenceLevel: "basic"
    }
  },

  // 9. HEADPHONES
  {
    id: "prod-9",
    name: "SonicPulse Studio Headphones",
    description: "Premium over-ear wireless noise cancelling headphones with custom 40mm drivers and 60h battery life.",
    category: "Audio",
    price: 335,
    priceINR: 27999,
    exchangeRate: 87.5,
    brand: "SonicPulse",
    productType: "headphones",
    warranty: "2 Year Warranty",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80"
    ],
    features: ["Custom 40mm Neodymium Drivers", "Hybrid Active Noise Cancelling", "60 Hours Battery Life", "Lossless Hi-Res Audio"],
    stock: 30,
    specifications: {
      brand: "SonicPulse",
      model: "Studio Wireless",
      earcupType: "Over-Ear Closed Back",
      driverSize: "40mm Neodymium",
      anc: true,
      transparencyMode: true,
      batteryLifeHours: 60,
      fastCharging: true,
      chargingConnector: "USB-C",
      numMics: 8,
      wiredOption: true,
      spatialAudio: true,
      codecSupport: "LDAC, aptX HD, AAC, SBC",
      bluetoothVersion: "5.4",
      foldable: true,
      carryingCase: true,
      headbandMaterial: "Memory Foam & Protein Leather",
      weight: "254g",
      compatibility: "iOS, Android, Windows, macOS, Audio Jack",
      colors: "Matte Black, Slate Silver",
    },
    intelligence: {
      aiCapabilities: [
        "Adaptive acoustic room calibration",
        "Personalized hearing curve EQ adjustment",
        "AI beamforming voice isolation",
        "Auto pause/play wear detection"
      ],
      useCases: ["Audio Production", "Travel", "Office Focus", "Gaming", "Music Listening"],
      idealFor: ["Audiophiles", "Music producers", "Frequent flyers", "Remote workers"],
      strengths: [
        "Industry leading 60-hour continuous battery life",
        "Deep immersive ANC noise cancellation",
        "Plush memory foam all-day comfort"
      ],
      limitations: [
        "Larger footprint than in-ear earbuds"
      ],
      tags: ["headphones", "audio", "anc", "over-ear", "hi-res", "studio"],
      compatibility: ["iOS", "Android", "macOS", "Windows", "3.5mm Audio"],
      intelligenceLevel: "advanced"
    }
  },

  // 10. TABLET
  {
    id: "prod-10",
    name: "TabPro AI Slate 13",
    description: "Ultra-thin 13-inch OLED creator tablet powered by AI NPU, magnetic stylus, and optional 5G.",
    category: "Mobile Devices",
    price: 719,
    priceINR: 59999,
    exchangeRate: 87.5,
    brand: "TabPro",
    productType: "tablet",
    warranty: "1 Year Limited Warranty",
    image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&auto=format&fit=crop&q=80"
    ],
    features: ["13-inch 120Hz Ultra OLED", "Magnetic Pen & Keyboard Support", "16GB RAM / 256GB Storage", "14-Hour All Day Battery"],
    stock: 18,
    specifications: {
      brand: "TabPro",
      model: "AI Slate 13",
      displaySize: 13,
      displayType: "Tandem OLED",
      resolution: "2880x1920",
      refreshRate: 120,
      processor: "TabPro M4 NPU Chip",
      ramGB: 16,
      storageGB: 256,
      stylusSupport: true,
      keyboardSupport: true,
      batteryCapacity: 10200,
      batteryLifeHours: 14,
      os: "TabOS AI",
      has5G: true,
      wifi: "Wi-Fi 6E",
      bluetooth: "5.3",
      weight: "445g",
      colors: "Space Black, Silver",
    },
    intelligence: {
      aiCapabilities: [
        "Handwriting to structured digital text recognition",
        "AI canvas sketch to render generation",
        "Multi-window AI assistant sidebar",
        "Real-time voice dictation & auto-formatting"
      ],
      useCases: ["Digital Art & Design", "Note Taking", "Document Editing", "Media Consumption", "Presentations"],
      idealFor: ["Digital artists", "Students", "Executives", "Mobile designers"],
      strengths: [
        "Vibrant 120Hz Tandem OLED display",
        "Ultra-light 445g sleek aluminum body",
        "Fluid low-latency stylus input"
      ],
      limitations: [
        "Keyboard cover & stylus sold separately"
      ],
      tags: ["tablet", "mobile", "oled", "drawing", "stylus", "creativity"],
      compatibility: ["TabOS", "iOS", "Windows", "Android Apps"],
      intelligenceLevel: "advanced"
    }
  },

  // 11. FITNESS BAND
  {
    id: "prod-11",
    name: "FitPulse Ultra Band",
    description: "Slim light activity tracker providing 24/7 pulse, SpO2, sleep tracking, and 14-day extended battery.",
    category: "Wearables",
    price: 119,
    priceINR: 9999,
    exchangeRate: 87.5,
    brand: "FitPulse",
    productType: "fitness_band",
    warranty: "1 Year Warranty",
    image: "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=600&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=600&auto=format&fit=crop&q=80"
    ],
    features: ["1.47\" Curved AMOLED", "24/7 Heart Rate & SpO2", "14-Day Extended Battery", "50m Waterproof"],
    stock: 50,
    specifications: {
      brand: "FitPulse",
      model: "Ultra Band 5",
      displaySize: 1.47,
      displayType: "AMOLED",
      batteryLifeDays: 14,
      heartRate: true,
      spo2: true,
      sleepTracking: true,
      stressTracking: true,
      stepTracking: true,
      workoutModes: 95,
      gps: false,
      waterResistance: "5 ATM (50m)",
      bluetooth: "5.3",
      compatibility: "iOS, Android",
      weight: "22g",
      colors: "Graphite Black, Coral Pink, Electric Blue",
    },
    intelligence: {
      aiCapabilities: [
        "Automated workout activity detection",
        "Sleep quality AI score & sleep advice",
        "Continuous SpO2 respiratory tracking"
      ],
      useCases: ["Daily Activity Tracking", "Workout Monitoring", "Sleep Tracking", "Step Counting"],
      idealFor: ["Casual fitness enthusiasts", "Runners", "Swimmers", "Budget-conscious buyers"],
      strengths: [
        "Featherlight 22g comfortable design",
        "Outstanding 14-day battery life",
        "Affordable health tracking"
      ],
      limitations: [
        "Uses connected phone GPS rather than built-in GPS"
      ],
      tags: ["fitness-band", "wearable", "health", "activity-tracker", "battery"],
      compatibility: ["iOS", "Android", "Apple Health", "Google Fit"],
      intelligenceLevel: "basic"
    }
  },

  // 12. CAMERA
  {
    id: "prod-12",
    name: "Optix Pro Mirrorless Camera",
    description: "45MP full-frame mirrorless camera with AI deep-learning autofocus, 8K RAW video recording, and 5-axis IBIS.",
    category: "Photography",
    price: 1319,
    priceINR: 109999,
    exchangeRate: 87.5,
    brand: "Optix",
    productType: "camera",
    warranty: "2 Year Limited Warranty",
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&auto=format&fit=crop&q=80"
    ],
    features: ["45MP Full-Frame CMOS Sensor", "8K 30fps RAW Video Recording", "AI Deep Learning Autofocus", "8-Stops 5-Axis IBIS"],
    stock: 7,
    specifications: {
      brand: "Optix",
      model: "Pro R5",
      cameraType: "Full-Frame Mirrorless",
      sensorType: "36x24mm Full-Frame BSI CMOS",
      megapixels: 45,
      imageProcessor: "Optix DIGIC X AI Processor",
      lensMount: "Optix RF Mount",
      isoRange: "100-51,200 (Expandable to 102,400)",
      shutterSpeed: "1/8000 to 30 sec",
      videoResolution: "8K DCI at 30 fps, 4K at 120 fps",
      maxFps: 20,
      inBodyStabilization: true,
      autofocusPoints: 1053,
      viewfinderType: "5.76M-Dot OLED EVF",
      screenSize: "3.2-inch",
      screenType: "Vari-Angle Touchscreen LCD",
      wifi: true,
      bluetooth: "5.1",
      batteryLifePhotos: 490,
      weight: "650g",
      colors: "Matte Black",
    },
    intelligence: {
      aiCapabilities: [
        "AI Subject detection (Humans, Animals, Vehicles, Birds)",
        "Eye-tracking intelligent auto-focus",
        "AI night scene noise reduction processing",
        "Automatic horizon leveler"
      ],
      useCases: ["Professional Photography", "Filmmaking", "Wildlife Photography", "Events & Portraits"],
      idealFor: ["Professional photographers", "Cinematographers", "Content creators"],
      strengths: [
        "Crystal clear 45MP resolution",
        "Unbeatable 8K video capability",
        "Rock-solid 5-axis image stabilization"
      ],
      limitations: [
        "High data storage requirement for 8K video files"
      ],
      tags: ["camera", "photography", "45mp", "8k-video", "full-frame", "mirrorless"],
      compatibility: ["RF Lenses", "SD UHS-II", "CFexpress Type B", "HDMI", "USB-C 3.2"],
      intelligenceLevel: "premium"
    }
  },

  // 13. TELEVISION
  {
    id: "prod-13",
    name: "VividView 65\" 4K OLED TV",
    description: "65-inch cinema OLED TV featuring Neural 4K Upscaling, 120Hz gaming engine, and Dolby Vision IQ.",
    category: "Home Entertainment",
    price: 1559,
    priceINR: 129999,
    exchangeRate: 87.5,
    brand: "VividView",
    productType: "television",
    warranty: "3 Year Panel Warranty",
    image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=600&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=600&auto=format&fit=crop&q=80"
    ],
    features: ["65\" 4K Self-Lit OLED Panel", "Neural AI 4K Upscaling Processor", "120Hz VRR & G-Sync Gaming", "Dolby Vision & Atmos"],
    stock: 10,
    specifications: {
      brand: "VividView",
      model: "C4 OLED 65",
      screenSize: 65,
      displayTechnology: "Self-Lit OLED evo",
      resolution: "3840x2160 (4K UHD)",
      refreshRate: 120,
      hdrSupport: "Dolby Vision IQ, HDR10 Pro, HLG",
      smartPlatform: "VividOS AI Smart TV",
      audioOutput: "40W",
      speakerChannels: "2.2 Channel",
      hdmiPorts: 4,
      usbPorts: 3,
      wifi: "Wi-Fi 6",
      bluetooth: "5.2",
      voiceRemote: true,
      gamingFeatures: "VRR, ALLM, FreeSync Premium, G-Sync",
      wallMountable: true,
      weight: "18.5kg",
      dimensions: "1441 x 826 x 45.1 mm",
    },
    intelligence: {
      aiCapabilities: [
        "Alpha 9 Gen 7 AI Processor 4K upscaling",
        "AI Brightness Control based on ambient light",
        "AI Sound Pro 9.1.2 virtual channel up-mixing",
        "Voice-activated smart home dashboard"
      ],
      useCases: ["Home Cinema", "4K Gaming", "Sports Viewing", "Streaming"],
      idealFor: ["Movie buffs", "Next-gen gamers", "Living rooms", "Home theater setups"],
      strengths: [
        "Infinite contrast ratio with perfect blacks",
        "Lightning fast 0.1ms response time for gaming",
        "Ultra-thin bezel design"
      ],
      limitations: [
        "Heavy shipping package requiring 2-person wall mounting"
      ],
      tags: ["tv", "television", "4k", "oled", "120hz", "home-theater", "gaming-tv"],
      compatibility: ["HDMI 2.1", "Apple AirPlay 2", "Google Cast", "Alexa", "HomeKit"],
      intelligenceLevel: "premium"
    }
  },

  // 14. GAMING CONSOLE
  {
    id: "prod-14",
    name: "TitanX NextGen Console",
    description: "16 TFLOPS gaming beast supporting 4K 120FPS gaming, hardware ray tracing, and ultra-fast 1TB custom SSD.",
    category: "Gaming",
    price: 539,
    priceINR: 44999,
    exchangeRate: 87.5,
    brand: "TitanX",
    productType: "gaming_console",
    warranty: "1 Year Manufacturer Warranty",
    image: "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=600&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=600&auto=format&fit=crop&q=80"
    ],
    features: ["16 TFLOPS Custom RDNA 3 GPU", "1TB Custom NVMe High-Speed SSD", "4K 120FPS & 8K Output", "Hardware Ray Tracing"],
    stock: 14,
    specifications: {
      brand: "TitanX",
      model: "Pro Console",
      cpu: "8-Core Zen 4 @ 3.8 GHz",
      gpu: "16.2 TFLOPS Custom RDNA 3",
      teraflops: 16.2,
      ramGB: 16,
      storageGB: 1024,
      storageType: "Custom High-Speed PCIe 4.0 NVMe SSD",
      expandableStorage: true,
      maxResolution: "8K UHD",
      maxFps: 120,
      rayTracing: true,
      discDrive: true,
      audioSupport: "Tempest 3D AudioTech, Dolby Atmos",
      wifi: "Wi-Fi 6E",
      bluetooth: "5.3",
      ports: "3x USB-A, 1x USB-C, HDMI 2.1, Ethernet",
      controllersIncluded: 1,
      weight: "4.2kg",
      dimensions: "390 x 104 x 260 mm",
      colors: "Matte White / Obsidian Black",
    },
    intelligence: {
      aiCapabilities: [
        "AI Super Resolution frame upscaling (FSR 3)",
        "Automated thermal performance management",
        "DirectStorage instantaneous load times"
      ],
      useCases: ["4K Gaming", "VR Gaming", "Media Streaming", "Esports"],
      idealFor: ["Gamers", "Esports players", "Entertainment centers"],
      strengths: [
        "Blazing fast 2-second game load times",
        "Immersive 3D audio & haptic controller feedback",
        "Expansive AAA game library support"
      ],
      limitations: [
        "Console size requires dedicated shelf space"
      ],
      tags: ["gaming", "console", "4k", "120fps", "ray-tracing", "ssd"],
      compatibility: ["HDMI 2.1 4K TVs", "TitanX Wireless Controllers", "Bluetooth Headsets"],
      intelligenceLevel: "advanced"
    }
  },

  // 15. KEYBOARD
  {
    id: "prod-15",
    name: "MechType Pro Keyboard",
    description: "Custom hot-swappable wireless mechanical keyboard with per-key RGB, sound dampening foam, and Tri-Mode connection.",
    category: "Computer Accessories",
    price: 155,
    priceINR: 12999,
    exchangeRate: 87.5,
    brand: "MechType",
    productType: "keyboard",
    warranty: "1 Year Warranty",
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80"
    ],
    features: ["Hot-Swappable Mechanical Switches", "Tri-Mode (Bluetooth, 2.4GHz, USB-C)", "Per-Key RGB Lighting", "Gasket Mounted Aluminium Frame"],
    stock: 35,
    specifications: {
      brand: "MechType",
      model: "Pro 75%",
      keyboardType: "Custom Mechanical Keyboard",
      switchType: "Pre-Lubed Linear Cream Switches",
      hotSwappable: true,
      keycapMaterial: "Double-Shot PBT Keycaps",
      layout: "75% Compact (82 Keys)",
      connectivity: "Wireless 2.4GHz, Bluetooth 5.1, USB-C Wired",
      bluetooth: true,
      wireless24GHz: true,
      batteryCapacity: 4000,
      batteryLifeHours: 200,
      rgbLighting: true,
      softwareSupport: "MechType QMK / VIA Compatible",
      wristRest: false,
      weight: "980g",
      dimensions: "320 x 135 x 38 mm",
      colors: "Retro Gray, Cyber RGB Black",
    },
    intelligence: {
      aiCapabilities: [],
      useCases: ["Coding", "Gaming", "Typing", "Desk Setup Aesthetics"],
      idealFor: ["Programmers", "Gamers", "Keyboard enthusiasts", "Typists"],
      strengths: [
        "Deep acoustic 'thock' sound profile",
        "Hot-swappable switches without soldering",
        "Long 200-hour battery life (RGB off)"
      ],
      limitations: [
        "Slightly heavier than plastic membrane keyboards"
      ],
      tags: ["keyboard", "mechanical", "hot-swappable", "wireless", "rgb", "typing"],
      compatibility: ["Windows", "macOS", "Linux", "iOS", "Android"],
      intelligenceLevel: "basic"
    }
  },

  // 16. MOUSE
  {
    id: "prod-16",
    name: "PrecisionGrip Ergonomic Mouse",
    description: "Ultra-precise ergonomic wireless mouse with 26,000 DPI optical sensor, MagSpeed wheel, and 70-day battery life.",
    category: "Computer Accessories",
    price: 95,
    priceINR: 7999,
    exchangeRate: 87.5,
    brand: "PrecisionGrip",
    productType: "mouse",
    warranty: "2 Year Warranty",
    image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&auto=format&fit=crop&q=80"
    ],
    features: ["26,000 DPI Darkfield Sensor", "MagSpeed Electromagnetic Scroll", "7 Programmable Buttons", "70-Day Battery + USB-C Fast Charge"],
    stock: 40,
    specifications: {
      brand: "PrecisionGrip",
      model: "MX Ergonomic 3S",
      sensorType: "26K DPI Optical Darkfield (Tracks on Glass)",
      maxDpi: 26000,
      pollingRate: "1000 Hz",
      buttons: 7,
      programmableButtons: 7,
      connectivity: "Logi Bolt 2.4GHz + Bluetooth Low Energy",
      bluetooth: true,
      wireless24GHz: true,
      batteryLifeDays: 70,
      rechargeable: true,
      weight: "141g",
      rgbLighting: false,
      gripType: "Ergonomic Palm Grip",
      colors: "Graphite Black, Pale Gray",
    },
    intelligence: {
      aiCapabilities: [
        "SmartShift automatic scroll wheel mode switching",
        "App-specific smart gesture assignment"
      ],
      useCases: ["Productivity", "Graphic Design", "Coding", "Office Work"],
      idealFor: ["Designers", "Software engineers", "Office workers", "Power users"],
      strengths: [
        "Ergonomic palm support reduces wrist strain",
        "1000 lines-per-second silent MagSpeed scroll wheel",
        "Tracks accurately even on glass surfaces"
      ],
      limitations: [
        "Right-handed ergonomic orientation"
      ],
      tags: ["mouse", "ergonomic", "wireless", "productivity", "dpi", "office"],
      compatibility: ["Windows", "macOS", "Linux", "iPadOS", "ChromeOS"],
      intelligenceLevel: "basic"
    }
  },

  // 17. MONITOR
  {
    id: "prod-17",
    name: "UltraView 34\" Curved Monitor",
    description: "34-inch WQHD QD-OLED curved gaming monitor featuring 175Hz refresh rate, 0.03ms response time, and USB-C 90W PD.",
    category: "Computer Accessories",
    price: 839,
    priceINR: 69999,
    exchangeRate: 87.5,
    brand: "UltraView",
    productType: "monitor",
    warranty: "3 Year Burn-in & Panel Warranty",
    image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&auto=format&fit=crop&q=80"
    ],
    features: ["34\" 21:9 WQHD QD-OLED (3440x1440)", "175Hz Refresh Rate & 0.03ms Response", "1800R Immersive Curve", "USB-C 90W Power Delivery & KVM"],
    stock: 9,
    specifications: {
      brand: "UltraView",
      model: "34 QD-OLED Curved",
      screenSize: 34,
      panelType: "Quantum Dot OLED (QD-OLED)",
      resolution: "3440x1440 (UltraWide QHD)",
      refreshRate: 175,
      responseTime: "0.03ms GtG",
      aspectRatio: "21:9",
      curvature: "1800R",
      hdrSupport: "VESA DisplayHDR True Black 400",
      colorGamut: "99.3% DCI-P3 / 149% sRGB",
      brightness: "1000 nits Peak",
      ports: "2x HDMI 2.1, 1x DisplayPort 1.4, 1x USB-C 90W PD, USB Hub",
      builtInSpeakers: false,
      heightAdjustable: true,
      vesaMount: "100x100mm",
      weight: "8.1kg",
      dimensions: "813 x 525 x 306 mm",
    },
    intelligence: {
      aiCapabilities: [
        "AI OLED Pixel Care & Heat Dissipation Algorithm",
        "Automatic source detection & KVM auto-switch"
      ],
      useCases: ["Ultrawide Gaming", "Video Editing", "Multi-Window Productivity", "Content Creation"],
      idealFor: ["Gamers", "Video editors", "Traders", "Software developers"],
      strengths: [
        "Breathtaking QD-OLED color richness & true blacks",
        "Ultra-smooth 175Hz refresh rate for competitive play",
        "Built-in 90W USB-C single cable laptop dock"
      ],
      limitations: [
        "Requires large desk depth for 1800R curved stand"
      ],
      tags: ["monitor", "ultrawide", "qd-oled", "175hz", "curved", "display"],
      compatibility: ["Windows", "macOS", "PS5", "Xbox Series X", "USB-C Laptops"],
      intelligenceLevel: "advanced"
    }
  },

  // 18. PRINTER
  {
    id: "prod-18",
    name: "PrintPro Laser AI Printer",
    description: "All-in-one wireless monochrome laser printer delivering 40 ppm speed, automatic double-sided printing, and AI OCR scan.",
    category: "Office Equipment",
    price: 275,
    priceINR: 22999,
    exchangeRate: 87.5,
    brand: "PrintPro",
    productType: "printer",
    warranty: "1 Year Warranty",
    image: "https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=600&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=600&auto=format&fit=crop&q=80"
    ],
    features: ["Fast 40 ppm Print Speed", "Automatic Duplex Printing", "Wireless Wi-Fi & AirPrint", "AI Document OCR Scanner"],
    stock: 16,
    specifications: {
      brand: "PrintPro",
      model: "LaserJet 400 AI",
      printerType: "Monochrome Laser All-in-One",
      colorMonochrome: "Monochrome",
      printSpeedPpm: 40,
      printResolution: "1200 x 1200 dpi",
      duplexPrinting: true,
      paperCapacity: "250-Sheet Paper Tray",
      supportedPaperSizes: "Letter, Legal, Executive, A4, A5, Envelopes",
      scannerType: "Flatbed + 50-Sheet ADF Auto Feeder",
      scanResolution: "1200 x 1200 dpi",
      faxSupport: false,
      connectivity: "Wi-Fi 5, Ethernet, USB 2.0",
      wifi: true,
      mobilePrinting: "Apple AirPrint, Mopria, PrintPro App",
      weight: "11.2kg",
      dimensions: "410 x 398 x 318 mm",
    },
    intelligence: {
      aiCapabilities: [
        "AI Optical Character Recognition (OCR) PDF conversion",
        "Automated toner level prediction & auto-replenishment"
      ],
      useCases: ["Office Printing", "Document Scanning", "Contract Duplex Printing", "Home Office"],
      idealFor: ["Small businesses", "Home offices", "Law firms", "Schools"],
      strengths: [
        "Crisp 40 ppm laser print output",
        "Cost-effective per-page toner yield",
        "Seamless mobile printing via AirPrint / WiFi"
      ],
      limitations: [
        "Monochrome print engine (black & white only)"
      ],
      tags: ["printer", "laser", "office", "duplex", "scanner", "wifi-print"],
      compatibility: ["Windows", "macOS", "iOS", "Android", "Linux"],
      intelligenceLevel: "basic"
    }
  },

  // 19. ROUTER
  {
    id: "prod-19",
    name: "NetGear WiFi 7 Mesh Router",
    description: "Tri-Band WiFi 7 mesh router system delivering up to 10Gbps speeds, 320MHz channels, and AI threat security protection.",
    category: "Networking",
    price: 395,
    priceINR: 32999,
    exchangeRate: 87.5,
    brand: "NetGear",
    productType: "router",
    warranty: "2 Year Warranty",
    image: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&auto=format&fit=crop&q=80"
    ],
    features: ["Next-Gen Tri-Band WiFi 7 (802.11be)", "Up to 10 Gbps Blazing Speed", "Coverage up to 3,000 sq ft per Node", "AI Network Security & Parental Controls"],
    stock: 22,
    specifications: {
      brand: "NetGear",
      model: "Nighthawk WiFi 7 RS700",
      wifiStandard: "Wi-Fi 7 (802.11be)",
      wifiVersion: "WiFi 7",
      maxSpeed: "10.8 Gbps Total Bandwidth",
      frequencyBands: "Tri-Band (2.4GHz / 5GHz / 6GHz)",
      has24GHz: true,
      has5GHz: true,
      has6GHz: true,
      wifiRange: "Up to 3,000 sq. ft.",
      lanPorts: 4,
      wanPort: true,
      ethernetSpeed: "1x 10GbE WAN + 1x 10GbE LAN + 4x 1GbE LAN",
      muMimo: true,
      ofdma: true,
      beamforming: true,
      meshSupport: true,
      parentalControls: true,
      securityFeatures: "WPA3, AI Malware Defender, VPN Server",
      vpnSupport: true,
      weight: "1.1kg",
      warranty: "2 Year Warranty",
    },
    intelligence: {
      aiCapabilities: [
        "AI Dynamic channel selection & interference avoidance",
        "Automated AI device traffic prioritization (QoS)",
        "Real-time zero-day threat detection"
      ],
      useCases: ["4K/8K Streaming", "Low Latency Gaming", "Smart Home IoT Networks", "VR / AR Streaming"],
      idealFor: ["Gamers", "Large households", "Smart home power users", "Remote workers"],
      strengths: [
        "Future-proof WiFi 7 speeds up to 10.8 Gbps",
        "Dedicated 6GHz high-capacity backhaul",
        "10GbE ultra-fast ethernet ports"
      ],
      limitations: [
        "Requires WiFi 7 compatible devices to reach maximum theoretical speeds"
      ],
      tags: ["router", "networking", "wifi7", "mesh", "gigabit", "internet"],
      compatibility: ["All WiFi Devices", "Fiber / Cable Modems", "Smart Home IoT"],
      intelligenceLevel: "advanced"
    }
  },

  // 20. OTHER / CUSTOM DOCK
  {
    id: "prod-20",
    name: "OmniDock Multi-Port Hub",
    description: "12-in-1 Thunderbolt 4 workstation dock supporting dual 4K / single 8K output, 100W PD power, and SD 4.0 card reader.",
    category: "Other",
    price: 179,
    priceINR: 14999,
    exchangeRate: 87.5,
    brand: "OmniDock",
    productType: "other",
    warranty: "2 Year Warranty",
    image: "https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&auto=format&fit=crop&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&auto=format&fit=crop&q=80"
    ],
    features: ["12-in-1 Thunderbolt 4 Ports Expansion", "100W Passthrough Power Delivery", "Dual 4K @ 60Hz or Single 8K @ 30Hz", "Built-in SD 4.0 & 2.5GbE Ethernet"],
    stock: 20,
    specifications: {
      brand: "OmniDock",
      model: "TB4 Pro 12-in-1",
      hubType: "Thunderbolt 4 Desktop Dock",
      thunderboltVersion: "Thunderbolt 4 / USB4",
      portsCount: 12,
      powerDeliveryWattage: 100,
      maxVideoOutput: "Single 8K @ 30Hz or Dual 4K @ 60Hz",
      material: "Anodized Aluminum Alloy",
      weight: "420g",
      compatibility: "macOS, Windows 11, Thunderbolt 4, USB4",
      warranty: "2 Year Warranty",
    },
    intelligence: {
      aiCapabilities: [
        "Smart Power Allocation algorithm",
        "Dynamic thermal protection sensor"
      ],
      useCases: ["Desk Cable Management", "Dual Monitor Setup", "Laptop Docking", "SD Card Transfers"],
      idealFor: ["Photographers", "Video editors", "MacBook & Windows laptop users", "Desk setup enthusiasts"],
      strengths: [
        "Clean single-cable connection for all peripherals & charging",
        "Blazing fast 40Gbps data transfer bandwidth",
        "Heavy-duty heat-dissipating aluminum chassis"
      ],
      limitations: [
        "Requires Thunderbolt 4 / USB4 port on host laptop for full feature support"
      ],
      tags: ["dock", "thunderbolt", "hub", "usb-c", "accessories", "other"],
      compatibility: ["Thunderbolt 4", "Thunderbolt 3", "USB4", "macOS", "Windows"],
      intelligenceLevel: "basic"
    }
  }
];
