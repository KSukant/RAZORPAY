import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc, getDocs, collection, serverTimestamp } from "firebase/firestore";
import fs from "fs";
import path from "path";

function getFirebaseConfig() {
  const envPath = path.join(process.cwd(), ".env.local");
  const config = {};
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, "utf-8").split("\n");
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith("NEXT_PUBLIC_FIREBASE_API_KEY=")) config.apiKey = trimmed.split("=")[1].trim();
      if (trimmed.startsWith("NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=")) config.authDomain = trimmed.split("=")[1].trim();
      if (trimmed.startsWith("NEXT_PUBLIC_FIREBASE_PROJECT_ID=")) config.projectId = trimmed.split("=")[1].trim();
      if (trimmed.startsWith("NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=")) config.storageBucket = trimmed.split("=")[1].trim();
      if (trimmed.startsWith("NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=")) config.messagingSenderId = trimmed.split("=")[1].trim();
      if (trimmed.startsWith("NEXT_PUBLIC_FIREBASE_APP_ID=")) config.appId = trimmed.split("=")[1].trim();
    }
  }
  return config;
}

const PRODUCTS = [
  {
    id: "prod-1",
    name: "NeuralSound AI Earbuds",
    description: "Adaptive noise cancelling earbuds with real-time AI audio translation and voice optimization.",
    category: "Audio",
    price: 199,
    priceINR: 17413,
    exchangeRate: 87.5,
    brand: "NeuralSound",
    productType: "earbuds",
    warranty: "1 Year Limited Warranty",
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
      compatibility: "iOS, Android",
      weight: "5.4g per earbud",
      colors: "Obsidian Black, Arctic White",
    },
    image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&auto=format&fit=crop&q=80",
    features: ["Real-time AI Translation", "Active Noise Cancellation", "36h Battery Life", "Spatial Audio"],
    stock: 45,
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
  {
    id: "prod-2",
    name: "Aegis Vision AI Smartwatch",
    description: "Bio-metric smartwatch equipped with predictive health monitoring and automated agentic alerts.",
    category: "Wearables",
    price: 299,
    priceINR: 26163,
    exchangeRate: 87.5,
    brand: "Aegis",
    productType: "smartwatch",
    warranty: "2 Year Limited Warranty",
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
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80",
    features: ["Predictive Vitals Engine", "AMOLED Retina Display", "Waterproof 50m", "5-Day Battery"],
    stock: 12,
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
  {
    id: "prod-3",
    name: "Nexus Hub Pro AI Speaker",
    description: "Smart home neural hub featuring edge computing AI assistant and room-calibrated spatial audio.",
    category: "Smart Home",
    price: 149,
    priceINR: 13038,
    exchangeRate: 87.5,
    brand: "Nexus",
    productType: "smart_speaker",
    warranty: "1 Year Limited Warranty",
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
    image: "https://images.unsplash.com/photo-1543512214-318c7553f230?w=600&auto=format&fit=crop&q=80",
    features: ["On-Device Edge AI", "Lossless Audio", "Multi-room Sync", "Zigbee / Matter Hub"],
    stock: 28,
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
  {
    id: "prod-4",
    name: "Clarity AI Smart Glasses",
    description: "Lightweight augmented reality glasses with voice-activated contextual AI overlay.",
    category: "AR / VR",
    price: 499,
    priceINR: 43663,
    exchangeRate: 87.5,
    brand: "Clarity",
    productType: "smart_glasses",
    warranty: "1 Year Limited Warranty",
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
    image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&auto=format&fit=crop&q=80",
    features: ["Micro-LED Display", "Voice & Gesture Control", "Ultra Light 48g", "Prescription Ready"],
    stock: 8,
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
  {
    id: "prod-5",
    name: "Aura Ring Health Tracker",
    description: "Sleek titanium smart ring analyzing sleep cycles, stress response, and recovery readiness.",
    category: "Wearables",
    price: 249,
    priceINR: 21788,
    exchangeRate: 87.5,
    brand: "Aura",
    productType: "smart_ring",
    warranty: "1 Year Limited Warranty",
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
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&auto=format&fit=crop&q=80",
    features: ["Titanium Shell", "NFC Touch Pay", "Sleep & HRV Analysis", "7-Day Battery"],
    stock: 19,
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
  {
    id: "prod-6",
    name: "CyberDeck Portable Workstation",
    description: "Compact dual-screen AI creator deck designed for mobile developers and prompt engineers.",
    category: "Computers",
    price: 899,
    priceINR: 78663,
    exchangeRate: 87.5,
    brand: "CyberDeck",
    productType: "laptop",
    warranty: "2 Year Limited Warranty",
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
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&auto=format&fit=crop&q=80",
    features: ["Dual OLED Touchscreen", "Neural NPU Accelerator", "32GB Unified Memory", "Magnesium Alloy"],
    stock: 5,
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
  }
];

async function seed() {
  console.log("==========================================");
  console.log("FIRESTORE PRODUCT SEEDING WITH PRODUCT TYPES");
  console.log("==========================================");

  const firebaseConfig = getFirebaseConfig();

  if (!firebaseConfig.projectId || !firebaseConfig.apiKey) {
    console.log("⚠️ Firebase credentials missing in .env.local.");
    return;
  }

  try {
    const app = initializeApp(firebaseConfig);
    const db = getFirestore(app);

    console.log("Seeding products with full Product Type & Specifications into Firestore...");

    const seededDocIds = [];
    for (const product of PRODUCTS) {
      const docRef = doc(db, "products", product.id);
      await setDoc(
        docRef,
        {
          id: product.id,
          name: product.name,
          description: product.description,
          category: product.category,
          price: product.price,
          image: product.image,
          features: product.features,
          stock: product.stock,
          productType: product.productType ?? null,
          brand: product.brand ?? null,
          specifications: product.specifications ?? null,
          intelligence: product.intelligence ?? null,
          warranty: product.warranty ?? null,
          priceINR: product.priceINR ?? null,
          exchangeRate: product.exchangeRate ?? null,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      seededDocIds.push(product.id);
      console.log(`✓ Seeded document [products/${product.id}] -> ${product.name} (type: ${product.productType})`);
    }

    const snapshot = await getDocs(collection(db, "products"));
    const existingDocs = [];
    snapshot.forEach((docSnap) => existingDocs.push(docSnap.id));

    console.log("\n==========================================");
    console.log(`VERIFICATION: ${existingDocs.length} Documents in Firestore 'products' Collection`);
    console.log("Document IDs:", existingDocs.join(", "));
    console.log("==========================================");
    process.exit(0);
  } catch (err) {
    console.error("\n❌ Seeding Error:", err.message);
    process.exit(1);
  }
}

seed();
