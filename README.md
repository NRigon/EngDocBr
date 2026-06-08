# ObraFoto Drive — Documentação Fotográfica de Obras (React Native / Expo)

App Android para registro fotográfico de obras com formulário estruturado, câmera em paisagem, **funcionamento offline (SQLite)**, **upload automático ao Google Drive** com organização de pastas, **relatórios em PDF**, busca/filtros, geolocalização e compartilhamento no WhatsApp.

> ⚠️ Usa módulos nativos (login Google, SQLite, câmera, localização). **Não roda no Expo Go** — exige *development build* (`npx expo run:android`) ou APK via EAS Build.

---

## 1. Telas (conforme o layout)

1. **Início** — dashboard com atalhos (Nova Foto, Minhas Fotos, Relatórios, Obras) e status de sincronização.
2. **Nova Foto** — formulário: Obra, Torre/Bloco, Pavimento, Ambiente, Etapa/Serviço, Legenda.
3. **Capturar Foto** — câmera nativa travada em **paisagem**.
4. **Prévia** — foto + checagens + resumo dos dados (Retirar / Usar Foto).
5. **Enviando** — salva na galeria, registra no banco local, faz upload ao Drive com barra de progresso.
6. **Sucesso** — confirmação, dados do arquivo e botão de WhatsApp.
7. **Minhas Fotos** — lista com busca e abas (Todas/Hoje/Semana/Mês), indicador de sincronização.
8. **Buscar/Filtros** — filtra por obra, torre, pavimento, etapa, período e palavra.
9. **Relatórios** — gera PDF (diário, semanal, por etapa, por período, para cliente).
10. **Perfil** — dados do usuário, conexão com o Drive, sair.

Navegação: **tab bar inferior** (Início / Buscar / Câmera / Relatórios / Perfil) com botão central destacado para o fluxo de foto.

---

## 2. Estrutura do código

```
App.js                          # Navegação raiz (tabs + stack do fluxo de foto)
src/theme.js                    # Cores, espaçamentos, tipografia
src/config.js                   # >>> Client IDs do Google + listas dos formulários <<<
src/context/AppContext.js       # Estado global (obras, pendências de sync, usuário)
src/db/database.js              # SQLite (tabelas obras/fotos + CRUD + busca)
src/components/
  Select.js                     # Dropdown (modal) sem dependência nativa extra
  ui.js                         # Header, Button, Card
src/navigation/TabNavigator.js  # Tab bar inferior + botão central da câmera
src/screens/                    # As 10 telas
src/services/
  googleDrive.js                # Cria árvore Obras/<obra>/Fotos/<ano>/<mês> e faz upload
  sync.js                       # Sincroniza fotos pendentes (offline-first)
  location.js                   # Geolocalização (best effort)
  pdfReport.js                  # Relatórios em PDF (expo-print)
  whatsapp.js                   # Compartilhamento (Share Intent + legenda)
src/hooks/useGoogleAuth.js      # OAuth Google (expo-auth-session) + SecureStore
src/utils/permissions.js        # Câmera + MediaLibrary
```

Banco local (`fotos`): guarda obra, torre, pavimento, ambiente, etapa, legenda, URI local, GPS, data e flag `synced`. As fotos são salvas **primeiro localmente** (funciona offline) e enviadas ao Drive quando há conexão/login.

---

## 3. Instalar e rodar

```powershell
# 1. Instalar dependências
npm install

# 2. Alinhar versões ao Expo SDK (evita erros de Gradle)
npx expo install --fix

# 3. Gerar a pasta nativa e compilar (você já tem JDK + Android Studio)
npx expo prebuild --platform android --clean
cd android
.\gradlew assembleDebug --stacktrace
```

APK em `android\app\build\outputs\apk\debug\app-debug.apk`.

> Se já existir uma pasta `android\` de um build anterior, **apague-a antes** (`Remove-Item -Recurse -Force android`) porque ela tem o `app.json`/dependências antigos embutidos.

> Se der "SDK location not found", crie `android\local.properties` com
> `sdk.dir=C:\\Users\\natar\\AppData\\Local\\Android\\Sdk` (ou defina a variável `ANDROID_HOME`).

---

## 4. Configurar o Google Cloud Console (upload no Drive)

### 4.1 Projeto e API
1. <https://console.cloud.google.com/> → crie um projeto.
2. **APIs e serviços → Biblioteca** → ative a **Google Drive API**.

### 4.2 Tela de consentimento OAuth
1. **Tela de permissão OAuth** → tipo **Externo**.
2. Preencha nome do app e e-mails de contato.
3. **Escopos**: adicione `.../auth/drive.file`.
4. **Usuários de teste**: adicione os Gmail que vão logar (ex.: `natarigonsc@gmail.com`).

### 4.3 Credenciais (dois Client IDs em "Criar credenciais → ID do cliente OAuth")
**a) Aplicativo Web** — para o expo-auth-session.
- Redirect URIs: `https://auth.expo.io/@SEU_USUARIO/obradoc` e `obradoc://`.
- Copie o **Web Client ID**.

**b) Android**
- Nome do pacote: `com.suaempresa.obradoc` (igual ao `android.package`).
- SHA-1 do keystore usado no APK:
  ```powershell
  # debug:
  keytool -list -v -keystore "$env:USERPROFILE\.android\debug.keystore" -alias androiddebugkey -storepass android -keypass android
  # release/EAS:
  eas credentials
  ```
- Copie o **Android Client ID**.

### 4.4 Preencher no app
Em `src/config.js`:
```js
androidClientId: "SEU_ANDROID_CLIENT_ID.apps.googleusercontent.com",
webClientId: "SEU_WEB_CLIENT_ID.apps.googleusercontent.com",
```
As fotos vão para **Obras / \<Nome da Obra\> / Fotos / \<Ano\> / \<Mês\>**, criada automaticamente.

---

## 5. WhatsApp (limitação do Android)
Não é possível anexar imagem **e** preencher o texto ao mesmo tempo via Share Intent sem a API Business (paga). Solução: a legenda é copiada para a área de transferência e a foto é compartilhada — basta **colar** no campo de mensagem ao escolher o grupo.

---

## 6. Recursos
Fotos em paisagem · envio automático ao Drive · funciona offline (SQLite) · legendas e dados obrigatórios · relatórios em PDF · busca inteligente · geolocalização · compartilhamento fácil · estrutura automática de pastas.
