export type Lang = "en" | "es";

export interface Translations {
  tagline: string;
  dropHint: string;
  browse: string;
  fileCount: (n: number) => string;
  zapIt: string;
  processing: string;
  authTitle: string;
  authSub: string;
  emailPlaceholder: string;
  send: string;
  sending: string;
  invalidEmail: string;
  otpTitle: string;
  otpSub: (email: string) => string;
  otpPlaceholder: string;
  otpEnterSix: string;
  verify: string;
  verifying: string;
  resend: string;
  resendSent: string;
  back: string;
  dashTitle: string;
  colName: string;
  colDate: string;
  colSize: string;
  colDownloads: string;
  colExpires: string;
  colUrl: string;
  copy: string;
  copied: string;
  logout: string;
  upload: string;
  expires: (d: string) => string;
  expired: string;
  noFiles: string;
  removeFile: string;
  langToggle: string;
  yourPlan: string;
  planMaxDownloads: string;
  planLinkValid: string;
  fileSizeLimit: string;
  dropZoneInline: string;
  dropZoneInlineActive: string;
  addMore: string;
  dropHere: string;
  downloadPreparing: string;
  downloadStarted: string;
  downloadStartedTitle: string;
  downloadNotFound: string;
  downloadNotFoundTitle: string;
  downloadExpiredTitle: string;
  downloadExpiredMessage: string;
  downloadGoHome: string;
  downloadAgain: string;
  blockedTitle: string;
  blockedList: string;
  // Folder translations
  newFolder: string;
  folderName: string;
  renameFolder: string;
  deleteFolder: string;
  confirmDeleteFolder: string;
  createFolder: string;
  cancel: string;
  noFilesOrFolders: string;
  rootFolder: string;
}

export const translations: Record<Lang, Translations> = {
  en: {
    tagline: "Send files. Get a link. Done.",
    dropHint: "Drop files here, or",
    browse: "browse",
    fileCount: (n) => (n === 1 ? "1 file ready" : `${n} files ready`),
    zapIt: "Zap it",
    processing: "Sending…",
    authTitle: "Enter your email",
    authSub: "We'll send you a one-time code to continue.",
    emailPlaceholder: "you@example.com",
    send: "Send code",
    sending: "Sending…",
    invalidEmail: "Invalid email",
    otpTitle: "Check your inbox",
    otpSub: (email) => `We sent a 6-digit code to ${email}`,
    otpPlaceholder: "000000",
    otpEnterSix: "Enter 6 digits",
    verify: "Verify",
    verifying: "Verifying…",
    resend: "Resend code",
    resendSent: "✓ Sent!",
    back: "← Back",
    dashTitle: "Your files",
    colName: "Name",
    colDate: "Date",
    colSize: "Size",
    colDownloads: "Downloads",
    colExpires: "Expires",
    colUrl: "Link",
    copy: "Copy",
    copied: "Copied!",
    logout: "Sign out",
    upload: "Upload new",
    expires: (d) => `in ${d}`,
    expired: "Expired",
    noFiles: "No files yet. Upload something!",
    removeFile: "Remove",
    langToggle: "ES",
    yourPlan: "Your plan",
    planMaxDownloads: "10 downloads per file",
    planLinkValid: "Links valid for 1 week",
    fileSizeLimit: "Any file type · Up to 1 GB",
    dropZoneInline: "Drop files here or click to upload",
    dropZoneInlineActive: "Drop to upload",
    addMore: "+ Add more",
    dropHere: "Drop here",
    downloadPreparing: "Preparing your download…",
    downloadStarted: "Your download has started.",
    downloadStartedTitle: "Download ready!",
    downloadNotFound: "This link has expired or does not exist.",
    downloadNotFoundTitle: "File not found",
    downloadExpiredTitle: "Link expired",
    downloadExpiredMessage: "This download link has expired or was removed.",
    downloadGoHome: "Go to home",
    downloadAgain: "Download again",
    blockedTitle: "Can't upload this file",
    blockedList: "Executables, folders and packages are not allowed.",
    // Folder translations
    newFolder: "New folder",
    folderName: "Folder name",
    renameFolder: "Rename folder",
    deleteFolder: "Delete folder",
    confirmDeleteFolder: "Delete folder and all its files?",
    createFolder: "Create folder",
    cancel: "Cancel",
    noFilesOrFolders: "No files or folders yet.",
    rootFolder: "Files",
  },
  es: {
    tagline: "Subí archivos. Conseguí un link. Listo.",
    dropHint: "Soltá archivos acá, o",
    browse: "explorá",
    fileCount: (n) => (n === 1 ? "1 archivo listo" : `${n} archivos listos`),
    zapIt: "Zap it",
    processing: "Enviando…",
    authTitle: "Ingresá tu email",
    authSub: "Te mandamos un código de un solo uso para continuar.",
    emailPlaceholder: "vos@ejemplo.com",
    send: "Enviar código",
    sending: "Enviando…",
    invalidEmail: "Email inválido",
    otpTitle: "Revisá tu bandeja",
    otpSub: (email) => `Enviamos un código de 6 dígitos a ${email}`,
    otpPlaceholder: "000000",
    otpEnterSix: "Ingresá 6 dígitos",
    verify: "Verificar",
    verifying: "Verificando…",
    resend: "Reenviar código",
    resendSent: "✓ ¡Enviado!",
    back: "← Volver",
    dashTitle: "Tus archivos",
    colName: "Nombre",
    colDate: "Fecha",
    colSize: "Tamaño",
    colDownloads: "Descargas",
    colExpires: "Vence",
    colUrl: "Link",
    copy: "Copiar",
    copied: "¡Copiado!",
    logout: "Cerrar sesión",
    upload: "Subir nuevo",
    expires: (d) => `en ${d}`,
    expired: "Vencido",
    noFiles: "Sin archivos. ¡Subí algo!",
    removeFile: "Quitar",
    langToggle: "EN",
    yourPlan: "Tu plan",
    planMaxDownloads: "10 descargas por archivo",
    planLinkValid: "Links válidos por 1 semana",
    fileSizeLimit: "Cualquier tipo · Hasta 1 GB",
    dropZoneInline: "Arrastrá archivos acá o hacé click para subir",
    dropZoneInlineActive: "Soltá para subir",
    addMore: "+ Agregar más",
    dropHere: "Soltá acá",
    downloadPreparing: "Preparando tu descarga…",
    downloadStarted: "Tu descarga comenzó.",
    downloadStartedTitle: "¡Descarga lista!",
    downloadNotFound: "Este link expiró o no existe.",
    downloadNotFoundTitle: "Archivo no encontrado",
    downloadExpiredTitle: "Link vencido",
    downloadExpiredMessage: "Este link de descarga expiró o fue eliminado.",
    downloadGoHome: "Ir al inicio",
    downloadAgain: "Descargar de nuevo",
    blockedTitle: "No se puede subir este archivo",
    blockedList: "Ejecutables, carpetas y paquetes no están permitidos.",
    // Folder translations
    newFolder: "Nueva carpeta",
    folderName: "Nombre de carpeta",
    renameFolder: "Renombrar carpeta",
    deleteFolder: "Eliminar carpeta",
    confirmDeleteFolder: "¿Eliminar carpeta y todos sus archivos?",
    createFolder: "Crear carpeta",
    cancel: "Cancelar",
    noFilesOrFolders: "Sin archivos ni carpetas.",
    rootFolder: "Archivos",
  },
};
