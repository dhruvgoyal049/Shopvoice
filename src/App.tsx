import { useEffect, useState } from "react";
import { Header } from "./components/Header";
import { LoadingState } from "./components/LoadingState";
import { ErrorMessage } from "./components/ErrorMessage";
import { VoiceButton } from "./components/VoiceButton";
import { VoiceStatus } from "./components/VoiceStatus";
import { useAuth } from "./hooks/useAuth";
import { useShoppingList } from "./hooks/useShoppingList";
import { useSpeechRecognition } from "./hooks/useSpeechRecognition";
import { parseVoiceCommand } from "./services/aiService";
import type { VoiceState } from "./types/shopping";
import type { ProductFilters } from "./types/product";
import { Home } from "./pages/Home";
import { Search } from "./pages/Search";
import { History } from "./pages/History";
import { ShoppingBag, Search as SearchIcon, History as HistoryIcon } from "lucide-react";

function App() {
  const { userId, loading: authLoading, error: authError } = useAuth();
  const {
    items,
    groupedByCategory,
    loading: listLoading,
    error: listError,
    clearError,
    addItems,
    removeItemByName,
    updateQuantityByName,
    togglePurchased,
    deleteItem,
    updateQuantity,
    clearList,
  } = useShoppingList(userId);

  const [lang, setLang] = useState("en-US");
  const { transcript, interimTranscript, isListening, startListening, error: speechError, isSupported, reset } =
    useSpeechRecognition(lang);

  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [voiceMessage, setVoiceMessage] = useState("");
  const [textInput, setTextInput] = useState("");

  // Search Page Local State
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFilters, setSearchFilters] = useState<ProductFilters>({});
  const [activeTab, setActiveTab] = useState<"list" | "search" | "history">("list");

  // Reflect the raw speech-recognition state into our richer voice state machine.
  useEffect(() => {
    if (isListening) setVoiceState("listening");
  }, [isListening]);

  useEffect(() => {
    if (speechError) {
      setVoiceState("error");
      setVoiceMessage(speechError);
      const t = setTimeout(() => {
        setVoiceState("idle");
        reset();
      }, 3000);
      return () => clearTimeout(t);
    }
  }, [speechError, reset]);

  const handleCommand = async (text: string) => {
    setVoiceState("processing");
    const command = await parseVoiceCommand(text);

    switch (command.intent) {
      case "ADD_ITEM":
      case "ADD_ITEMS":
        await addItems(command.items);
        break;
      case "REMOVE_ITEM":
      case "REMOVE_ITEMS":
        for (const item of command.items) await removeItemByName(item.name);
        break;
      case "UPDATE_QUANTITY":
        for (const item of command.items) await updateQuantityByName(item.name, item.quantity);
        break;
      case "CLEAR_LIST":
        await clearList();
        break;
      case "SEARCH_PRODUCT":
      case "FILTER_PRODUCTS":
        // Auto switch to Search Catalog tab, set matching filters
        setActiveTab("search");
        setSearchQuery(command.search || "");
        setSearchFilters(command.filters || {});
        break;
      case "UNKNOWN":
      default:
        setVoiceState("error");
        setVoiceMessage("I didn't understand that. Try \"Add 2 apples\".");
        setTimeout(() => {
          setVoiceState("idle");
          reset();
        }, 2500);
        return;
    }

    setVoiceState("success");
    setVoiceMessage(command.message);
    setTimeout(() => {
      setVoiceState("idle");
      reset();
    }, 2000);
  };

  // A final transcript arrived — send it off to be parsed into a structured command.
  useEffect(() => {
    if (!transcript) return;
    handleCommand(transcript);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transcript]);

  const error = authError || listError;

  return (
    <div className="max-w-md mx-auto min-h-screen bg-white shadow-sm flex flex-col relative pb-16">
      <Header />

      {error && (
        <div onClick={clearError} className="cursor-pointer">
          <ErrorMessage message={error} />
        </div>
      )}

      {/* Voice Assistant Controller */}
      <div className="flex flex-col items-center gap-3 py-5 border-b border-neutral-100 bg-linear-to-b from-white to-neutral-50/20">
        <VoiceButton state={voiceState} isSupported={isSupported} onPress={startListening} />
        <VoiceStatus
          state={voiceState}
          transcript={transcript}
          interimTranscript={interimTranscript}
          successMessage={voiceMessage}
          errorMessage={voiceMessage}
          lang={lang}
          onLangChange={setLang}
        />
        
        <form onSubmit={(e) => { e.preventDefault(); if (textInput.trim()) handleCommand(textInput); setTextInput(""); }} className="w-full max-w-[80%] mx-auto mt-2">
          <div className="relative flex items-center shadow-xs rounded-full">
            <input 
              type="text" 
              placeholder="Or type your command here..." 
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              disabled={voiceState === "processing"}
              className="w-full px-4 py-3 border border-neutral-200 rounded-full text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500/50 disabled:opacity-50 pr-12 transition-all bg-white"
            />
            <button 
              type="submit" 
              disabled={!textInput.trim() || voiceState === "processing"}
              className="absolute right-1.5 p-2 bg-emerald-500 text-white rounded-full hover:bg-emerald-600 disabled:opacity-50 disabled:hover:bg-emerald-500 transition-colors flex items-center justify-center cursor-pointer shadow-sm"
              aria-label="Send text command"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>
        </form>

        {!isSupported && (
          <p className="text-xs text-red-500 px-6 text-center">
            Voice recognition is not supported in this browser. Please use Chrome or another supported browser.
          </p>
        )}
      </div>

      {/* App Body Tabs */}
      <div className="flex-1 flex flex-col">
        {authLoading ? (
          <LoadingState label="Loading shopping list session" />
        ) : activeTab === "list" ? (
          listLoading ? (
            <LoadingState label="Synchronizing database list" />
          ) : (
            <Home
              userId={userId}
              items={items}
              groupedByCategory={groupedByCategory}
              onToggle={togglePurchased}
              onDelete={deleteItem}
              onQuantityChange={updateQuantity}
              onClearList={clearList}
              onAddRecommendation={(item) => addItems([item])}
            />
          )
        ) : activeTab === "search" ? (
          <Search
            query={searchQuery}
            onQueryChange={setSearchQuery}
            filters={searchFilters}
            onFiltersChange={setSearchFilters}
            onClearFilters={() => {
              setSearchQuery("");
              setSearchFilters({});
            }}
            onAddCatalogItem={(item) => addItems([item])}
          />
        ) : (
          <History userId={userId} />
        )}
      </div>

      {/* Pinned Bottom Nav Bar */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-neutral-100 flex items-center justify-around py-3 shadow-lg z-50">
        <button
          onClick={() => setActiveTab("list")}
          className={`flex flex-col items-center gap-1 text-[10px] font-semibold transition-colors cursor-pointer ${
            activeTab === "list" ? "text-emerald-600 font-bold" : "text-neutral-400 hover:text-neutral-600"
          }`}
        >
          <ShoppingBag className="w-5 h-5 animate-pulse" />
          My List
        </button>
        <button
          onClick={() => setActiveTab("search")}
          className={`flex flex-col items-center gap-1 text-[10px] font-semibold transition-colors cursor-pointer ${
            activeTab === "search" ? "text-emerald-600 font-bold" : "text-neutral-400 hover:text-neutral-600"
          }`}
        >
          <SearchIcon className="w-5 h-5" />
          Catalog
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={`flex flex-col items-center gap-1 text-[10px] font-semibold transition-colors cursor-pointer ${
            activeTab === "history" ? "text-emerald-605 font-bold" : "text-neutral-400 hover:text-neutral-600"
          }`}
        >
          <HistoryIcon className="w-5 h-5" />
          History
        </button>
      </nav>
    </div>
  );
}

export default App;
