import RouterApp from "./router/RouterApp";
import ChatBotAyuda from "./components/ChatBotAyuda"; // 👈 Importamos el bot
import ErrorBoundary from "./components/ErrorBoundary/ErrorBoundary";

function App() {
  return (
    <>
      <ErrorBoundary>
        <RouterApp />
      </ErrorBoundary>
      <ChatBotAyuda /> {/* 👈 Agregamos el bot aquí */}
    </>
  );
}

export default App;
