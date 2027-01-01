// Konten, Online-Spielstand und Rangliste. Nutzt die Kursheld-Konten (dasselbe Firebase-Projekt),
// aber nur die eigenen Sammlungen uh_users und uh_rank. Kursheld-Daten werden nicht angefasst.
(function(){
'use strict';
// Diese Angaben dürfen öffentlich sein, die Sicherheitsregeln schützen die Daten.
const CONFIG={apiKey:'AIzaSyBGACEa-2RDZFgq49LEtdCLViaGxjlM8rc',authDomain:'kursheld-320e2.firebaseapp.com',projectId:'kursheld-320e2',appId:'1:262406464514:web:b3239a10f4ce4ad2fcb31b'};
const SDK='https://www.gstatic.com/firebasejs/10.12.2/';
let au,fs,auth,db,ready=null;
const nameOk=n=>/^[A-Za-z0-9ÄÖÜäöüß_\-]{3,16}$/.test(n)&&!['adminzugang','uhbot'].includes(n.toLowerCase());
const mail=n=>n.toLowerCase().replace(/[äöüß]/g,c=>({'ä':'ae','ö':'oe','ü':'ue','ß':'ss'})[c])+'@spieler.kursheld.invalid';
function message(e){const c=(e&&e.code)||'';
  if(c.includes('email-already-in-use'))return'Dieser Name ist schon vergeben. Hast du schon ein Kursheld-Konto, tippe auf Anmelden.';
  if(c.includes('invalid-credential')||c.includes('wrong-password')||c.includes('user-not-found'))return'Name oder Passwort falsch.';
  if(c.includes('weak-password'))return'Das Passwort braucht mindestens 6 Zeichen.';
  if(c.includes('too-many-requests'))return'Zu viele Versuche. Warte kurz.';
  if(c.includes('permission-denied'))return'Keine Berechtigung. Sind die neuen Regeln bei Firebase veröffentlicht?';
  return'Keine Verbindung zum Server.'}

// Lädt Firebase und meldet jede Anmeldung an onUser.
function start(onUser){if(ready)return ready;
  return ready=(async()=>{const[a,x,y]=await Promise.all(['app','auth','firestore'].map(n=>import(SDK+'firebase-'+n+'.js')));au=x;fs=y;
    // Eigener Name: sonst würde Abmelden hier auch bei Kursheld abmelden.
    const app=a.initializeApp(CONFIG,'unternehmensheld');auth=au.getAuth(app);db=fs.getFirestore(app);
    if(window.UH_EMULATOR){au.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});fs.connectFirestoreEmulator(db,'127.0.0.1',8080)}
    au.onAuthStateChanged(auth,u=>onUser(u?{uid:u.uid,name:u.email.split('@')[0]}:null))})().catch(e=>{ready=null;throw e})}

async function register(name,pw){await au.createUserWithEmailAndPassword(auth,mail(name),pw)}
async function login(name,pw){await au.signInWithEmailAndPassword(auth,mail(name),pw)}
const logout=()=>au.signOut(auth);
const read=async uid=>{const d=await fs.getDoc(fs.doc(db,'uh_users',uid));return d.exists()?d.data():null};
// Speichert nur, wenn seit dem letzten Abgleich kein anderes Gerät geschrieben hat. Sonst kommt dessen Stand zurück.
function write(uid,synced,state,savedAt,rank){return fs.runTransaction(db,async t=>{
  const ref=fs.doc(db,'uh_users',uid),old=await t.get(ref);
  if(old.exists()&&old.data().savedAt!==synced)return old.data();
  t.set(ref,{state,savedAt});t.set(fs.doc(db,'uh_rank',uid),{...rank,updatedAt:savedAt});return null})}
async function remove(uid){await fs.deleteDoc(fs.doc(db,'uh_ideas',uid)).catch(()=>{});await fs.deleteDoc(fs.doc(db,'uh_users',uid));await fs.deleteDoc(fs.doc(db,'uh_rank',uid))}
async function ranking(){const q=fs.query(fs.collection(db,'uh_rank'),fs.orderBy('worth','desc'),fs.limit(50));
  return(await fs.getDocs(q)).docs.map(d=>({uid:d.id,...d.data()}))}

// Nur lesen: der eigene Eintrag, den Kursheld in seine Rangliste schreibt (Bargeld und Gesamtvermögen).
async function kursheld(uid){const d=await fs.getDoc(fs.doc(db,'leaderboard',uid));return d.exists()?{cash:d.data().cash,worth:d.data().worth}:null}

// Für die KI: Idee und Produktnamen hochladen, Ergebnis lesen.
const saveIdea=(uid,idea,products)=>fs.setDoc(fs.doc(db,'uh_ideas',uid),{idea,products,updatedAt:Date.now()});
const readAi=async uid=>{const d=await fs.getDoc(fs.doc(db,'uh_ai',uid));return d.exists()?d.data():null};

window.UHCloud={saveIdea,readAi,kursheld,start,register,login,logout,read,write,remove,ranking,nameOk,message};
})();
