import { useHashRoute } from './hooks/useHashRoute.js';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import TestCasesPage from './pages/TestCasesPage.jsx';
import RunsPage from './pages/RunsPage.jsx';

// Кореневий компонент: каркас сторінки (шапка, вміст, футер)
// і вибір екрана за поточним маршрутом.
export default function App() {
  const route = useHashRoute('/cases');

  return (
    <div className="app">
      <Header route={route} />
      <main className="main">{route.startsWith('/runs') ? <RunsPage /> : <TestCasesPage />}</main>
      <Footer />
    </div>
  );
}
