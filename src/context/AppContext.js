import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import * as SecureStore from "expo-secure-store";
import {
  initDatabase,
  listObras,
  countPending,
  addObra as dbAddObra,
  updateObra as dbUpdateObra,
  deleteObra as dbDeleteObra,
} from "../db/database";

const AppContext = createContext(null);
const USER_KEY = "user_profile";

export function AppProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [obras, setObras] = useState([]);
  const [pending, setPending] = useState(0);
  const [user, setUser] = useState(null); // null = não logado

  const refreshObras = useCallback(async () => {
    setObras(await listObras()); // array de objetos {nome,status,torres,pavimentos}
  }, []);

  const refreshPending = useCallback(async () => {
    setPending(await countPending());
  }, []);

  // --- Obras ---
  const addObra = useCallback(async (obra) => {
    await dbAddObra({ ...obra, nome: obra.nome.trim() });
    await refreshObras();
  }, [refreshObras]);

  const updateObra = useCallback(async (nomeOriginal, obra) => {
    await dbUpdateObra(nomeOriginal, { ...obra, nome: obra.nome.trim() });
    await refreshObras();
  }, [refreshObras]);

  const removeObra = useCallback(async (nome) => {
    await dbDeleteObra(nome);
    await refreshObras();
  }, [refreshObras]);

  const getObra = useCallback((nome) => obras.find((o) => o.nome === nome) || null, [obras]);

  // --- Usuário / login ---
  const saveUser = useCallback(async (u) => {
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(u));
    setUser(u);
  }, []);

  const signOutUser = useCallback(async () => {
    await SecureStore.deleteItemAsync(USER_KEY);
    setUser(null);
  }, []);

  useEffect(() => {
    (async () => {
      await initDatabase();
      await refreshObras();
      await refreshPending();
      try {
        const stored = await SecureStore.getItemAsync(USER_KEY);
        if (stored) {
          setUser(JSON.parse(stored));
        } else {
          // App 100% offline: cria um perfil local padrão (sem login Google).
          const def = { nome: "Engenheiro(a)", email: "", foto: null };
          await SecureStore.setItemAsync(USER_KEY, JSON.stringify(def));
          setUser(def);
        }
      } catch {
        setUser({ nome: "Engenheiro(a)", email: "", foto: null });
      }
      setReady(true);
    })();
  }, [refreshObras, refreshPending]);

  return (
    <AppContext.Provider
      value={{
        ready,
        obras,
        obraNames: obras.map((o) => o.nome),
        pending,
        user,
        refreshObras,
        refreshPending,
        addObra,
        updateObra,
        removeObra,
        getObra,
        saveUser,
        signOutUser,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp deve ser usado dentro de <AppProvider>");
  return ctx;
}
