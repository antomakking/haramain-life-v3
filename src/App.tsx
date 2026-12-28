import TmpPanduan from './pages/TmpPanduan';
import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { AppShell } from './components/AppShell';
import HomePage from './pages/HomePage';
import { RouteTracker } from './components/Tracking';
import { SeoManager } from './components/Seo';
import { RequireLogin } from './components/RequireLogin';

// Halaman selain beranda dimuat saat dibuka agar beranda cepat tampil
const PanduanPage = lazy(() => import('./pages/PanduanPage'));
const StorePage = lazy(() => import('./pages/StorePage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const HistoryPage = lazy(() => import('./pages/HistoryPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const LivePage = lazy(() => import('./pages/LivePage'));
const PrayerTimesPage = lazy(() => import('./pages/PrayerTimesPage'));
const PrayerCalendarPage = lazy(() => import('./pages/PrayerCalendarPage'));
const QiblaPage = lazy(() => import('./pages/QiblaPage'));
const EmergencyPage = lazy(() => import('./pages/EmergencyPage'));
const ImamPage = lazy(() => import('./pages/ImamPage'));
const EstimatorPage = lazy(() => import('./pages/EstimatorPage'));
const GateMapPage = lazy(() => import('./pages/GateMapPage'));
const CrowdTrendPage = lazy(() => import('./pages/CrowdTrendPage'));
const JournalPage = lazy(() => import('./pages/JournalPage'));
const InfoPage = lazy(() => import('./pages/InfoPage'));
const WeatherPage = lazy(() => import('./pages/WeatherPage'));
const AudioPage = lazy(() => import('./pages/AudioPage'));
const MurottalPage = lazy(() => import('./pages/MurottalPage'));
const DuaPage = lazy(() => import('./pages/DuaPage'));
const RoamingPage = lazy(() => import('./pages/RoamingPage'));
const RoamingOrderPage = lazy(() => import('./pages/RoamingOrderPage'));
const AgentDashboardPage = lazy(() => import('./pages/AgentDashboardPage'));
const AgentRegisterPage = lazy(() => import('./pages/AgentRegisterPage'));
const StoreOrderPage = lazy(() => import('./pages/StoreOrderPage'));
const KajianPage = lazy(() => import('./pages/KajianPage'));
const BelajarPage = lazy(() => import('./pages/BelajarPage'));
const ArabicPage = lazy(() => import('./pages/ArabicPage'));
const FushaPage = lazy(() => import('./pages/FushaPage'));
const BeritaPage = lazy(() => import('./pages/BeritaPage'));
const FawaidPage = lazy(() => import('./pages/FawaidPage'));
const VideoKajianPage = lazy(() => import('./pages/VideoKajianPage'));
const QuranPage = lazy(() => import('./pages/QuranPage'));
const QuranReaderPage = lazy(() => import('./pages/QuranReaderPage'));
const TadarusPage = lazy(() => import('./pages/TadarusPage'));
const ZiyarahPage = lazy(() => import('./pages/ZiyarahPage'));
const SejarahKotaPage = lazy(() => import('./pages/SejarahKotaPage'));
const SirahPage = lazy(() => import('./pages/SirahPage'));
const PendampingUmrahPage = lazy(() => import('./pages/PendampingUmrahPage'));
const PendampingHajiPage = lazy(() => import('./pages/PendampingHajiPage'));
const MuseumPage = lazy(() => import('./pages/MuseumPage'));
const KotaInfoPage = lazy(() => import('./pages/KotaInfoPage'));
const HotelKulinerPage = lazy(() => import('./pages/HotelKulinerPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

export default function App() {
  return (
    <>
    <RouteTracker />
    <SeoManager />
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<HomePage />} />
        <Route path="store" element={<Lazy><StorePage /></Lazy>} />
        <Route path="riwayat" element={<Lazy><HistoryPage /></Lazy>} />
        <Route path="profil" element={<Lazy><ProfilePage /></Lazy>} />
        <Route path="live" element={<Navigate to="/live/makkah" replace />} />
        <Route path="live/:city" element={<Lazy><LivePage /></Lazy>} />
        <Route path="jadwal-shalat" element={<Lazy><PrayerTimesPage /></Lazy>} />
        <Route path="jadwal-shalat/kalender" element={<Lazy><PrayerCalendarPage /></Lazy>} />
        <Route path="jadwal-shalat/kiblat" element={<Lazy><QiblaPage /></Lazy>} />
        <Route path="cuaca" element={<Lazy><WeatherPage /></Lazy>} />
        <Route path="darurat" element={<Lazy><EmergencyPage /></Lazy>} />
        <Route path="berita" element={<Lazy><BeritaPage /></Lazy>} />
        <Route path="berita/:id" element={<Lazy><BeritaPage /></Lazy>} />
        {/* Terbuka dengan pratinjau: tamu melihat sebagian isi, anggota melihat semuanya */}
        <Route path="doa" element={<Lazy><DuaPage /></Lazy>} />
        <Route path="doa/:cat" element={<Lazy><DuaPage /></Lazy>} />
        <Route path="roaming" element={<Lazy><RoamingPage /></Lazy>} />
        <Route path="agen/:code" element={<Lazy><RoamingPage /></Lazy>} />
        <Route path="daftar-agen" element={<Lazy><AgentRegisterPage /></Lazy>} />
        <Route path="panduan" element={<Lazy><PanduanPage /></Lazy>} />
        <Route path="panduan/:slug" element={<Lazy><PanduanPage /></Lazy>} />
        <Route path="belajar/:jenis" element={<Lazy><BelajarPage /></Lazy>} />
        <Route path="ziyarah" element={<Lazy><ZiyarahPage /></Lazy>} />
        <Route path="ziyarah/:id" element={<Lazy><ZiyarahPage /></Lazy>} />
        <Route path="sirah" element={<Lazy><SirahPage /></Lazy>} />
        <Route path="sirah/:bab" element={<Lazy><SirahPage /></Lazy>} />
        <Route path="ziyarah/sejarah/:city" element={<Lazy><SejarahKotaPage /></Lazy>} />
        <Route path="ziyarah/sejarah/:city/:bab" element={<Lazy><SejarahKotaPage /></Lazy>} />
        {/* Wajib login */}
        <Route element={<RequireLogin />}>
          <Route path="imam" element={<Lazy><ImamPage /></Lazy>} />
          <Route path="imam/murottal" element={<Lazy><MurottalPage /></Lazy>} />
          <Route path="estimasi" element={<Lazy><EstimatorPage /></Lazy>} />
          <Route path="peta" element={<Lazy><GateMapPage /></Lazy>} />
          <Route path="fasilitas" element={<Lazy><GateMapPage tab="fasilitas" /></Lazy>} />
          <Route path="tren" element={<Lazy><CrowdTrendPage /></Lazy>} />
          <Route path="jurnal" element={<Lazy><JournalPage /></Lazy>} />
          <Route path="audio-adzan" element={<Lazy><AudioPage /></Lazy>} />
          <Route path="hotel-kuliner" element={<Lazy><HotelKulinerPage /></Lazy>} />
          <Route path="kuliner" element={<Lazy><HotelKulinerPage kind="kuliner" /></Lazy>} />
          <Route path="roaming/pesanan/:id" element={<Lazy><RoamingOrderPage /></Lazy>} />
          <Route path="tmp-panduan" element={<TmpPanduan />} />
          <Route path="dasbor-agen" element={<Lazy><AgentDashboardPage /></Lazy>} />
          <Route path="store/pesanan/:id" element={<Lazy><StoreOrderPage /></Lazy>} />
          <Route path="kajian" element={<Lazy><KajianPage /></Lazy>} />
          <Route path="bahasa-arab/fusha" element={<Lazy><FushaPage /></Lazy>} />
          <Route path="bahasa-arab/fusha/:level" element={<Lazy><FushaPage /></Lazy>} />
          <Route path="bahasa-arab/fusha/:level/:unit" element={<Lazy><FushaPage /></Lazy>} />
          <Route path="bahasa-arab" element={<Lazy><ArabicPage /></Lazy>} />
          <Route path="bahasa-arab/:section" element={<Lazy><ArabicPage /></Lazy>} />
          <Route path="bahasa-arab/:section/:id" element={<Lazy><ArabicPage /></Lazy>} />
          <Route path="fawaid" element={<Lazy><FawaidPage /></Lazy>} />
          <Route path="video-kajian" element={<Lazy><VideoKajianPage /></Lazy>} />
          <Route path="quran" element={<Lazy><QuranPage /></Lazy>} />
          <Route path="quran/hal/:page" element={<Lazy><QuranReaderPage /></Lazy>} />
          <Route path="quran/tadarus" element={<Lazy><TadarusPage /></Lazy>} />
          <Route path="pendamping-umrah" element={<Lazy><PendampingUmrahPage /></Lazy>} />
          <Route path="pendamping-haji" element={<Lazy><PendampingHajiPage /></Lazy>} />
          <Route path="ziyarah/pejabat/:city" element={<Lazy><KotaInfoPage mode="pejabat" /></Lazy>} />
          <Route path="ziyarah/kampus/:city" element={<Lazy><KotaInfoPage mode="kampus" /></Lazy>} />
          <Route path="ziyarah/museum/:city" element={<Lazy><MuseumPage /></Lazy>} />
        </Route>
        <Route path="admin" element={<Lazy><AdminPage /></Lazy>} />
        <Route path="tentang" element={<Lazy><InfoPage kind="about" /></Lazy>} />
        <Route path="privasi" element={<Lazy><InfoPage kind="privacy" /></Lazy>} />
        <Route path="*" element={<Lazy><NotFoundPage /></Lazy>} />
      </Route>
      <Route path="masuk" element={<Lazy><LoginPage /></Lazy>} />
    </Routes>
    </>
  );
}

function Lazy({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center" role="status" aria-label="Memuat">
          <span className="h-8 w-8 animate-spin rounded-full border-4 border-line border-t-ink" />
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
