import React, { createContext, useContext, useState } from 'react';

const TRANSLATIONS = {
  en: {
    brand: 'AnajRakshak',
    tagline: "Protecting a Farmer's Hard Work Even After Harvesting.",
    navHome: 'Home',
    navProblem: 'Problem & Solution',
    navHow: 'How It Works',
    navModules: 'Modules',
    navScenarios: 'Scenarios',
    openDashboard: 'Open Dashboard',
    officerLogin: 'Officer Login',
    logout: 'Sign Out',
    heroSub:
      'An AI-powered post-harvest weather risk intelligence platform enabling agricultural officers to safeguard small and marginal farmers against unexpected rainfall, high humidity, and grain spoilage — without requiring farmers to own smartphones or paid sensors.',
    heroCtaPrimary: 'Launch Intelligence Dashboard',
    heroCtaSecondary: 'Explore Demo Scenarios',
    problemEyebrow: 'THE POST-HARVEST CHALLENGE',
    problemHeading: 'Where Weather Intelligence Protects Rural Harvests.',
    problemBody1:
      'After weeks of hard labour, harvested wheat, rice, soybean, maize, and gram must be dried safely before storage. Sudden unseasonal rain, overcast skies, or excessive ambient humidity can re-wet drying grain and cause severe post-harvest spoilage.',
    problemBody2:
      'Small and marginal farmers rarely have access to timely, crop-specific weather risk guidance. AnajRakshak solves this through a centralized institutional dashboard where agricultural officers monitor villages and generate printable bilingual advisories.',
    scenariosHeading: 'Three Post-Harvest Drying Scenarios',
    scenariosSub:
      'Inspect how AnajRakshak classifies drying suitability across favourable, moderate, and high-risk weather conditions — with transparent reasoning.',
    modulesHeading: 'Intelligence Modules We Provide',
    modulesSub:
      'Built like a real agricultural department operations platform: weather analysis, AI/ML risk prediction, printable village advisories, and field verification.',
    howHeading: 'Built for Farmers Without Smartphones',
    footerTitle: 'Empowering Small & Marginal Farmers Across India',
    // Dashboard nav
    dashOverview: 'Dashboard Overview',
    dashRisk: 'AI Drying Risk',
    dashWeather: 'Weather Analysis',
    dashAdvisories: 'Village Advisories',
    dashMap: 'Risk Map',
    dashLocations: 'Locations',
    dashCrops: 'Crops & Thresholds',
    dashField: 'Field Verification',
    dashReports: 'Reports & Analytics',
    dashSettings: 'Users & Settings',
    // Common labels
    riskLow: 'LOW RISK',
    riskMedium: 'MEDIUM RISK',
    riskHigh: 'HIGH RISK',
    demoBadge: 'Demonstration Data',
    liveBadge: 'Live Open-Meteo API',
    disclaimerShort:
      'Weather-based drying suitability assessment — not a laboratory grain-moisture measurement.',
    printAdvisory: 'Print Official Notice',
    downloadPdf: 'Download PDF',
    downloadCsv: 'Export CSV',
    generateAdvisory: 'Generate Village Advisory',
    analyzeNow: 'Run Risk Assessment',
    villagesMonitored: 'Monitored Villages',
    highRiskLocs: 'High-Risk Locations',
    mediumRiskLocs: 'Medium-Risk Locations',
    lowRiskLocs: 'Low-Risk Locations',
    recentAlerts: 'Recent Agricultural Alerts',
    recentAdvisories: 'Recent Village Advisories',
  },
  hi: {
    brand: 'अनाजरक्षक (AnajRakshak)',
    tagline: 'कटाई के बाद भी किसान की मेहनत की रक्षा।',
    navHome: 'मुख्य पृष्ठ',
    navProblem: 'समस्या व समाधान',
    navHow: 'कार्यप्रणाली',
    navModules: 'मॉड्यूल',
    navScenarios: 'परिदृश्य',
    openDashboard: 'डैशबोर्ड खोलें',
    officerLogin: 'अधिकारी लॉगिन',
    logout: 'लॉगआउट',
    heroSub:
      'यह AI आधारित कटाई-उपरांत मौसम जोखिम प्रणाली कृषि अधिकारियों को छोटे और सीमांत किसानों की उपज को बेमौसम बारिश, अधिक नमी और सड़न से बचाने में मदद करती है — बिना किसानों के पास स्मार्टफोन या महंगे सेंसर की आवश्यकता के।',
    heroCtaPrimary: 'इंटेलीजेंस डैशबोर्ड खोलें',
    heroCtaSecondary: 'डेमो परिदृश्य देखें',
    problemEyebrow: 'कटाई के बाद की चुनौती',
    problemHeading: 'जहाँ मौसम विज्ञान ग्रामीण उपज की रक्षा करता है।',
    problemBody1:
      'कटाई के बाद गेहूँ, धान, सोयाबीन, मक्का और चना को भंडारण से पहले सही ढंग से सुखाना आवश्यक है। अचानक बारिश, बादल या अधिक नमी से सूखती हुई फसल खराब हो सकती है।',
    problemBody2:
      'छोटे किसानों के पास समय पर फसल-विशिष्ट मौसम जानकारी नहीं होती। अनाजरक्षक एक केंद्रीकृत डैशबोर्ड के माध्यम से कृषि अधिकारियों को गांव-वार प्रिंट करने योग्य हिंदी व अंग्रेजी सलाह तैयार करने में सक्षम बनाता है।',
    scenariosHeading: 'तीन कटाई-उपरांत सुखाने के परिदृश्य',
    scenariosSub:
      'देखें कि अनाजरक्षक अनुकूल, मध्यम और उच्च जोखिम वाले मौसम में फसल सुखाने की उपयुक्तता का आकलन कैसे करता है।',
    modulesHeading: 'प्रमुख कृषि बुद्धिमत्ता मॉड्यूल',
    modulesSub:
      'कृषि विभाग के लिए निर्मित संपूर्ण प्रणाली: मौसम विश्लेषण, AI जोखिम पूर्वानुमान, ग्राम-स्तरीय पीडीएफ सलाह और फील्ड सत्यापन।',
    howHeading: 'बिना स्मार्टफोन वाले किसानों के लिए निर्मित',
    footerTitle: 'भारत के छोटे और सीमांत किसानों के लिए सशक्त समाधान',
    // Dashboard nav
    dashOverview: 'मुख्य डैशबोर्ड',
    dashRisk: 'AI जोखिम पूर्वानुमान',
    dashWeather: 'मौसम विश्लेषण',
    dashAdvisories: 'ग्राम-वार सलाह',
    dashMap: 'जोखिम मानचित्र',
    dashLocations: 'स्थान प्रबंधन',
    dashCrops: 'फसल व मानक',
    dashField: 'फील्ड सत्यापन',
    dashReports: 'रिपोर्ट व विश्लेषण',
    dashSettings: 'उपयोगकर्ता व सेटिंग्स',
    // Common labels
    riskLow: 'कम जोखिम',
    riskMedium: 'मध्यम जोखिम',
    riskHigh: 'उच्च जोखिम',
    demoBadge: 'प्रदर्शन डेटा (Demo)',
    liveBadge: 'लाइव मौसम API',
    disclaimerShort:
      'यह मौसम आधारित सुखाने की उपयुक्तता का आकलन है — अनाज नमी की प्रयोगशाला जांच नहीं।',
    printAdvisory: 'आधिकारिक सूचना प्रिंट करें',
    downloadPdf: 'PDF डाउनलोड करें',
    downloadCsv: 'CSV निर्यात करें',
    generateAdvisory: 'ग्राम सलाह तैयार करें',
    analyzeNow: 'जोखिम आकलन चलाएं',
    villagesMonitored: 'निगरानी वाले गांव',
    highRiskLocs: 'उच्च जोखिम स्थान',
    mediumRiskLocs: 'मध्यम जोखिम स्थान',
    lowRiskLocs: 'कम जोखिम स्थान',
    recentAlerts: 'हालिया कृषि चेतावनियाँ',
    recentAdvisories: 'हालिया ग्राम सलाह रिपोर्ट',
  },
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('anajrakshak_lang') || 'en');

  const changeLang = (next) => {
    setLang(next);
    localStorage.setItem('anajrakshak_lang', next);
  };

  const toggleLang = () => changeLang(lang === 'en' ? 'hi' : 'en');

  const t = (key) => TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key;

  return (
    <LanguageContext.Provider value={{ lang, setLang: changeLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
