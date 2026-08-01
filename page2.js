// ======================================================
// PAGE2.JS - TAFA
// PARTIE 1/3
// IMPORTS + AUTHENTIFICATION + PROFIL
// ======================================================

// ===============================
// IMPORT FIREBASE
// ===============================

import {
initializeApp
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import {

getAuth,  
onAuthStateChanged,  
signOut

} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

import {

getDatabase,  
ref,  
get,  
set,  
update,  
onValue,  
remove

} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js";
// ===============================
// IMPORT AGORA VOIX
// ===============================

import AgoraRTC from 
"https://cdn.jsdelivr.net/npm/agora-rtc-sdk-ng@4.20.2/+esm";
// ===============================
// CONFIGURATION FIREBASE
// ===============================

const firebaseConfig = {

apiKey: "AIzaSyA4uKcTk_6q4pY74oHkAN0JrbbhuhLHdGs",  

authDomain: "meet-in-46d33.firebaseapp.com",  

databaseURL:  
"https://meet-in-46d33-default-rtdb.europe-west1.firebasedatabase.app",  

projectId: "meet-in-46d33",  

storageBucket:  
"meet-in-46d33.firebasestorage.app",  

messagingSenderId:  
"660481042237",  

appId:  
"1:660481042237:web:d47bc9044398ebb8d48754"

};

// ===============================
// INITIALISATION FIREBASE
// ===============================

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const database = getDatabase(app);

// ===============================
// VARIABLES GLOBALES
// ===============================

let userSession = null;

let currentUserData = null;

let activeLanguageFilter = "all";

let activeRoomId = null;

let activeRoomListener = null;

let activeChatListener = null;
// ===============================
// AGORA VOIX
// ===============================

let agoraClient = null;

let localAudioTrack = null;

let microphoneActive = true;

// ===============================
// ATTENDRE CHARGEMENT HTML
// ===============================

document.addEventListener(
"DOMContentLoaded",
()=>{

initialiserApplication();

});

// ===============================
// INITIALISATION APPLICATION
// ===============================

function initialiserApplication(){

// Vérification connexion Firebase  

onAuthStateChanged(  
auth,  
async(user)=>{  


    if(!user){  


        window.location.href =  
        "index.html";  


        return;  

    }  



    userSession = user;  



    await analyserProfil();  



    synchroniserChambresEnTempsReel();  



    verifierLienInvitationDirect();  



});

}

// ===============================
// ANALYSE DU PROFIL UTILISATEUR
// ===============================

async function analyserProfil(){

if(!userSession)  
return;  



const profilRef =  
ref(  
    database,  
    `users/${userSession.uid}`  
);  



const snapshot =  
await get(profilRef);  




if(snapshot.exists()){  


    currentUserData =  
    snapshot.val();  



}else{  


    currentUserData = {  

        email:userSession.email,  

        nom_complet:"Utilisateur"  

    };  


    await set(  
        profilRef,  
        currentUserData  
    );  


}  




const nom =  

currentUserData.surnom ||  

currentUserData.nom_complet ||  

"Utilisateur";  




const welcome =  
document.getElementById(  
    "welcomeText"  
);  


const avatar =  
document.getElementById(  
    "userAvatar"  
);  



if(welcome)  

welcome.innerText =  
`bienvenue😊, ${nom}`;  



if(avatar)  

avatar.innerText =  
nom.charAt(0)  
.toUpperCase();  




calculerCompletionProfil();

}

// ===============================
// BARRE COMPLETION PROFIL
// ===============================

function calculerCompletionProfil(){

if(!currentUserData)  
return;  




let pourcentage = 50;  



if(currentUserData.tranche_age)  

pourcentage += 25;  



if(currentUserData.langue_cible)  

pourcentage += 25;  





const widget =  
document.getElementById(  
    "profileWidget"  
);  



const progress =  
document.getElementById(  
    "profileProgress"  
);  



const text =  
document.getElementById(  
    "progressText"  
);  




if(pourcentage < 100){  



    widget?.classList.remove(  
        "hidden"  
    );  


    if(progress)  

    progress.style.width =  
    `${pourcentage}%`;  



    if(text)  

    text.innerText =  
    `${pourcentage}% complété`;  



}else{  


    widget?.classList.add(  
        "hidden"  
    );  


}

}

// ===============================
// ENREGISTREMENT PROFIL
// ===============================

document.addEventListener(
"submit",
async(e)=>{

if(  
    e.target.id !== "profileForm"  
)  
return;  



e.preventDefault();  



if(!userSession)  
return;  




const age =  
document.getElementById(  
    "profileAge"  
).value;  



const langue =  
document.getElementById(  
    "profileLang"  
).value;  





await update(  

    ref(  
        database,  
        `users/${userSession.uid}`  
    ),  

    {  

        tranche_age:age,  

        langue_cible:langue  

    }  

);  





closeModal(  
    "editProfileModal"  
);  



await analyserProfil();

});

// ======================================================
// PAGE2.JS - TAFA
// PARTIE 2/3
// CHAMBRES + SYNCHRONISATION FIREBASE
// ======================================================

// ===============================
// CHANGEMENT DES SECTIONS
// ===============================

window.switchMainSection = function(type){

const sectionLangues =  
document.getElementById(  
    "sectionLangues"  
);  


const sectionEntraide =  
document.getElementById(  
    "sectionEntraide"  
);  


const tabLangues =  
document.getElementById(  
    "tabLangues"  
);  


const tabEntraide =  
document.getElementById(  
    "tabEntraide"  
);  




if(type === "langues"){  


    sectionLangues  
    ?.classList.remove("hidden");  


    sectionEntraide  
    ?.classList.add("hidden");  


    tabLangues  
    ?.classList.add("active");  


    tabEntraide  
    ?.classList.remove("active");  



}else{  


    sectionLangues  
    ?.classList.add("hidden");  


    sectionEntraide  
    ?.classList.remove("hidden");  


    tabLangues  
    ?.classList.remove("active");  


    tabEntraide  
    ?.classList.add("active");  


}

};

// ===============================
// CREATION CHAMBRE LANGUE
// ===============================

document.addEventListener(
"submit",
async(e)=>{

if(  
    e.target.id !== "createRoomForm"  
)  
return;  



e.preventDefault();  



const nom =  

document.getElementById(  
    "roomName"  
).value.trim();  



const langue =  

document.getElementById(  
    "roomLang"  
).value;  



const age =  

document.getElementById(  
    "roomAgeTarget"  
).value;  



await creerChambre(  

    "langues",  

    nom,  

    langue,  

    age  

);  



closeModal(  
    "createRoomModal"  
);  



e.target.reset();

});

// ===============================
// CREATION SALON ENTRAIDE
// ===============================

document.addEventListener(
"submit",
async(e)=>{

if(  
    e.target.id !== "createSupportRoomForm"  
)  
return;  



e.preventDefault();  




const sujet =  

document.getElementById(  
    "supportRoomName"  
).value.trim();  




await creerChambre(  

    "entraide",  

    sujet,  

    "Anonyme",  

    "Tous"  

);  




closeModal(  
    "createSupportRoomModal"  
);  



e.target.reset();

});

// ===============================
// CREER UNE CHAMBRE FIREBASE
// ===============================

// ===============================
// CREER UNE CHAMBRE FIREBASE
// VERSION CORRIGEE
// ===============================

async function creerChambre(
type,
nom,
langue,
age
) {

if (!userSession)  
    return;  
  
  
  
const id = "room_" + Date.now();  
  
  
  
const nomUtilisateur =  
      
    currentUserData?.surnom ||  
      
    currentUserData?.nom_complet ||  
      
    "Utilisateur";  
  
  
  
  
// Création de la chambre  
  
const chambre = {  
      
      
    id: id,  
      
      
    nom: nom,  
      
      
    langue: langue,  
      
      
    tranche_age: age,  
      
      
    ownerId: userSession.uid,  
      
      
    type: type,  
      
      
    membres_count: 1,  
      
      
    createdAt: Date.now()  
      
      
      
};  
  
  
  
  
// 1 - Enregistrer la chambre  
  
await set(  
      
    ref(  
        database,  
        `chambres/${id}`  
    ),  
      
    chambre  
      
);  
  
  
  
  
  
// 2 - Ajouter automatiquement le créateur comme participant  
  
await set(  
      
    ref(  
        database,  
        `chambres/${id}/participants/${userSession.uid}`  
    ),  
      
    {  
          
          
        uid: userSession.uid,  
          
          
        nom:  
              
            type === "entraide"  
              
            ?  
              
            "Anonyme"  
              
            :  
              
            nomUtilisateur  
          
          
          
    }  
      
);  
  
  
  
  
  
// 3 - Mettre le compteur réel  
  
await update(  
      
    ref(  
        database,  
        `chambres/${id}`  
    ),  
      
    {  
          
        membres_count: 1  
          
    }  
      
);  
  
  
  
  
  
// 4 - Entrer dans la chambre  
  
await actionRejoindreChambre(id);

}

// ===============================
// FILTRAGE LANGUES
// ===============================

window.filterLanguage =
function(lang,event){

activeLanguageFilter = lang;  



document  
.querySelectorAll(  
    ".category-badge"  
)  
.forEach(btn=>{  


    btn.classList.remove(  
        "active"  
    );  


});  




event  
?.target  
?.classList  
.add("active");  




synchroniserChambresEnTempsReel();

};

// ===============================
// ECOUTE FIREBASE CHAMBRES
// ===============================

function synchroniserChambresEnTempsReel(){

onValue(  

    ref(  
        database,  
        "chambres"  
    ),  


    (snapshot)=>{  



        const langueBox =  
        document.getElementById(  
            "roomsContainer"  
        );  



        const entraideBox =  
        document.getElementById(  
            "supportRoomsContainer"  
        );  




        if(!langueBox || !entraideBox)  
        return;  




        langueBox.innerHTML = "";  


        entraideBox.innerHTML = "";  





        if(!snapshot.exists()){  



            langueBox.innerHTML =  

            `<div class="loading-placeholder">  
            Aucune chambre active.  
            </div>`;  



            entraideBox.innerHTML =  

            `<div class="loading-placeholder">  
            Aucun salon actif.  
            </div>`;  



            return;  


        }  





        const chambres =  
        snapshot.val();  




        Object.values(chambres)  
        .forEach(room=>{  





            if(  
                room.type==="langues"  
                &&  
                activeLanguageFilter!=="all"  
                &&  
                room.langue!==activeLanguageFilter  
            ){  

                return;  

            }  





            let bouton = "";

if(room.ownerId === userSession.uid){

    bouton = `
        <button
        class="btn-join"
        onclick="actionRejoindreChambre('${room.id}')">
        Rejoindre
        </button>

        <button
        class="btn-delete"
        onclick="actionSupprimerChambre('${room.id}', event)">
        🗑
        </button>
    `;

}else{

    bouton = `
        <button
        class="btn-join"
        onclick="actionRejoindreChambre('${room.id}')">
        Rejoindre
        </button>
    `;

}




            const html =  

            `  
            <div class="room-card">  


                <div class="room-details">  


                <h3>${room.nom}</h3>  


                <div class="room-meta">  


                <span class="badge badge-lang">  
                ${room.langue}  
                </span>  


                <span class="badge badge-age">  
                ${room.tranche_age}  
                </span>  


                </div>  


                </div>  


                <div class="room-footer">  


                <span>  
                👥 ${room.membres_count || 0}/10  
                </span>  


                ${bouton}  


                </div>  


            </div>  
            `;  




            if(room.type==="entraide"){  


                entraideBox  
                .insertAdjacentHTML(  
                    "beforeend",  
                    html  
                );  


            }else{  


                langueBox  
                .insertAdjacentHTML(  
                    "beforeend",  
                    html  
                );  


            }  



        });  





        if(window.lucide)  

        lucide.createIcons();  



    }  


);

}

// ===============================
// SUPPRESSION CHAMBRE
// ===============================

window.actionSupprimerChambre =
async function(id,event){

event?.stopPropagation();  



if(  
    !confirm(  
        "Supprimer cette chambre ?"  
    )  
)  
return;  




await remove(  

    ref(  
        database,  
        `chambres/${id}`  
    )  

);  



await remove(  

    ref(  
        database,  
        `messages/${id}`  
    )  

);

};
// ======================================================
// PAGE2.JS - TAFA
// PARTIE 3/3
// CHAT + PARTICIPANTS + INVITATION + DECONNEXION
// ======================================================

// ===============================
// REJOINDRE UNE CHAMBRE
// ===============================

window.actionRejoindreChambre = async function(id){

    const snap = await get(
        ref(database, `chambres/${id}`)
    );

    if(!snap.exists()){

        alert("Cette chambre n'existe plus.");
        return;

    }

    const room = snap.val();

    const participantsSnap = await get(
        ref(database, `chambres/${id}/participants`)
    );

    const participants = participantsSnap.exists()
        ? Object.keys(participantsSnap.val())
        : [];

    const estProprietaire = room.ownerId === userSession.uid;

    if(
        participants.length >= 10 &&
        !participants.includes(userSession.uid) &&
        !estProprietaire
    ){

        alert("Cette chambre est complète (10 personnes maximum).");
        return;

    }

    activeRoomId = id;

    document
    .getElementById("appContainer")
    ?.classList
    .add("hidden");

    document
    .getElementById("roomViewContainer")
    ?.classList
    .remove("hidden");

    document
    .getElementById("activeRoomTitle")
    .innerText = room.nom;

    document
    .getElementById("activeRoomBadge")
    .innerText = room.langue;

    let nomAffichage;

    if(room.type === "entraide"){

        const ancienParticipant =
            participantsSnap.exists()
            ? participantsSnap.val()[userSession.uid]
            : null;

        if(
            ancienParticipant &&
            ancienParticipant.nom
        ){

            nomAffichage = ancienParticipant.nom;

        }else{

            nomAffichage =
                "Anonyme_" +
                Math.floor(1000 + Math.random() * 9000);

        }

    }else{

        nomAffichage =
            currentUserData?.surnom ||
            currentUserData?.nom_complet ||
            "Utilisateur";

    }

    const dejaPresent = participants.includes(userSession.uid);

    if(!dejaPresent){

        await set(
            ref(
                database,
                `chambres/${id}/participants/${userSession.uid}`
            ),
            {
                uid: userSession.uid,
                nom: nomAffichage,
                anonyme: room.type === "entraide"
            }
        );

    }

    await actualiserCompteurMembres(id);

    ecouterChambre(
        id,
        room.ownerId
    );

};

// ===============================
// ECOUTE PARTICIPANTS + MESSAGES
// ===============================

function ecouterChambre(id,ownerId){

if(activeRoomListener)  

activeRoomListener();  



if(activeChatListener)  

activeChatListener();  





// PARTICIPANTS  


activeRoomListener = onValue(  

    ref(  
        database,  
        `chambres/${id}/participants`  
    ),  


    snapshot=>{  


        const box =  
        document.getElementById(  
            "participantsGridContainer"  
        );  


        if(!box)  
        return;  



        box.innerHTML="";  



        if(!snapshot.exists()){  

            quitterChambreActuelle();  

            return;  

        }  



        const data=snapshot.val();  

actualiserCompteurMembres(id);

        document  
        .getElementById("participantCount")  
        .innerText =  
        Object.keys(data).length;  




        if(!data[userSession.uid]){  

            alert(  
            "Vous avez été retiré du salon."  
            );  

            quitterChambreActuelle();  

            return;  

        }  




        Object.keys(data)  
        .forEach(uid=>{  


            const membre=data[uid];  



            const kick =  

            ownerId===userSession.uid  
            &&  
            uid!==ownerId  

            ?  

            `  
            <button  
            class="btn-kick"  
            onclick="exclureMembre('${uid}')">  
            ×  
            </button>  
            `  

            :  

            "";  





            box.insertAdjacentHTML(  

                "beforeend",  

                `  

                <div class="participant-avatar-block">  


                <div class="p-avatar">  

                ${membre.nom  
                .charAt(0)  
                .toUpperCase()}  

                </div>  


                <span class="p-name">  

                ${membre.nom}  

                </span>  


                ${kick}  


                </div>  

                `  

            );  


        });  



        refreshIcons();  


    }  

);  






// MESSAGES  


activeChatListener = onValue(  

    ref(  
        database,  
        `messages/${id}`  
    ),  


    snapshot=>{  


        const box =  
        document.getElementById(  
            "chatMessagesFlow"  
        );  


        if(!box)  
        return;  



        box.innerHTML="";  



        if(snapshot.exists()){  


            Object.values(snapshot.val())  

            .sort(  
            (a,b)=>  
            a.timestamp-b.timestamp  
            )  

            .forEach(msg=>{  



                const classe =  

                msg.senderId===userSession.uid  

                ?  

                "outgoing"  

                :  

                "incoming";  




                box.insertAdjacentHTML(  

                "beforeend",  

                `  

                <div class="msg-bubble ${classe}">  

                <span class="sender">  

                ${msg.senderName}  

                </span>  


                <span>  

                ${securiserTexte(msg.text)}  

                </span>  


                </div>  

                `  

                );  



            });  



            box.scrollTop =  
            box.scrollHeight;  


        }  


    }  

);

}

// ===============================
// ENVOI MESSAGE
// ===============================

document.addEventListener(
"submit",

async e => {  
      
    if (e.target.id !== "chatSendForm")  
        return;  
      
      
    e.preventDefault();  
      
      
    const input = document.getElementById(  
        "chatInputField"  
    );  
      
      
    const text = input.value.trim();  
      
      
    if (!text || !activeRoomId)  
        return;  
      
      
      
    // Vérifier le type de chambre  
    const roomSnap = await get(  
        ref(database, `chambres/${activeRoomId}`)  
    );  
      
      
    let nomAffichage = "Utilisateur";  
      
      
    if (roomSnap.exists()) {  
          
        const room = roomSnap.val();  
          
          
        if(room.type === "entraide"){  

const participantSnap = await get(  
    ref(  
        database,  
        `chambres/${activeRoomId}/participants/${userSession.uid}/nom`  
    )  
);  


nomAffichage = participantSnap.exists()  
? participantSnap.val()  
: "Anonyme";

}
else {

nomAffichage =  
                currentUserData?.surnom ||  
                currentUserData?.nom_complet ||  
                "Utilisateur";  
              
        }  
          
    }  
      
      
      
    const id =  
        "msg_" + Date.now();  
      
      
      
    await set(  
          
        ref(  
            database,  
            `messages/${activeRoomId}/${id}`  
        ),  
          
        {  
              
            text: text,  
              
            senderId: userSession.uid,  
              
            senderName: nomAffichage,  
              
            timestamp: Date.now()  
              
        }  
          
    );  
      
      
    input.value = "";  
      
});

// ===============================
// SECURITE TEXTE CHAT
// ===============================





async function rejoindreVoix(){

try{

if(!activeRoomId){
alert("Entrez dans une chambre avant");
return;
}


if(agoraClient)
return;


console.log("Démarrage Agora");


agoraClient = AgoraRTC.createClient({
mode:"rtc",
codec:"vp8"
});


await agoraClient.join(
"26248ea9b819471d83fb68b162c59359",
activeRoomId,
null,
userSession.uid
);


localAudioTrack =
await AgoraRTC.createMicrophoneAudioTrack();


await agoraClient.publish(
localAudioTrack
);


document.getElementById("voiceStatus")
.innerText="En ligne";


console.log("Vocal connecté");


}
catch(error){

console.error(error);

alert(
"Erreur vocal : "+error.message
);

}

}

async function couperMicro(){

    if(!localAudioTrack)
    return;


    microphoneActive = !microphoneActive;


    await localAudioTrack.setEnabled(
        microphoneActive
    );


    const btn =
    document.getElementById(
        "muteVoiceBtn"
    );


    if(microphoneActive){

        btn.innerHTML =
        "🔇 Couper micro";

    }else{

        btn.innerHTML =
        "🎤 Activer micro";

    }

}

async function quitterVoix(){


if(localAudioTrack){

localAudioTrack.close();

localAudioTrack = null;

}



if(agoraClient){

await agoraClient.leave();

agoraClient = null;

}



document
.getElementById("voiceStatus")
.innerText =
"Hors ligne";
document
.getElementById("joinVoiceBtn")
?.classList.remove("hidden");


document
.getElementById("leaveVoiceBtn")
?.classList.add("hidden");


document
.getElementById("muteVoiceBtn")
?.classList.add("hidden");


}



function securiserTexte(text){

return text  

.replace(/</g,"&lt;")  

.replace(/>/g,"&gt;");

}

// ===============================
// COMPTEUR MEMBRES
// ===============================

async function actualiserCompteurMembres(id){

    const participantsSnap = await get(
        ref(database, `chambres/${id}/participants`)
    );

    const nombre = participantsSnap.exists()
        ? Object.keys(participantsSnap.val()).length
        : 0;

    await update(
        ref(database, `chambres/${id}`),
        {
            membres_count: nombre
        }
    );

}
// ===============================
// EXCLURE UN MEMBRE
// ===============================

window.exclureMembre = async function(uid){

    if(!activeRoomId)
        return;

    const roomSnap = await get(
        ref(database, `chambres/${activeRoomId}`)
    );

    if(!roomSnap.exists())
        return;

    const room = roomSnap.val();

    if(uid === room.ownerId){

        alert("Impossible de retirer le propriétaire.");
        return;

    }

    await remove(
        ref(
            database,
            `chambres/${activeRoomId}/participants/${uid}`
        )
    );

    await actualiserCompteurMembres(activeRoomId);

};

window.quitterChambreActuelle = async function(){

    if(!activeRoomId)
        return;

    if(activeRoomListener)
        activeRoomListener();

    if(activeChatListener)
        activeChatListener();

    const roomSnap = await get(
        ref(database, `chambres/${activeRoomId}`)
    );

    if(roomSnap.exists()){

        const room = roomSnap.val();

        if(room.ownerId !== userSession.uid){

            await remove(
                ref(
                    database,
                    `chambres/${activeRoomId}/participants/${userSession.uid}`
                )
            );

            await actualiserCompteurMembres(activeRoomId);

        }

    }

    activeRoomId = null;

    document
    .getElementById("roomViewContainer")
    ?.classList
    .add("hidden");

    document
    .getElementById("appContainer")
    ?.classList
    .remove("hidden");

};

document
.getElementById("joinVoiceBtn")
?.addEventListener(
"click",
rejoindreVoix
);


document
.getElementById("leaveVoiceBtn")
?.addEventListener(
"click",
quitterVoix
);
document
.getElementById("muteVoiceBtn")
?.addEventListener(
"click",
couperMicro
);
// ===============================
// PARTAGE INVITATION
// ===============================

window.partagerLienChambre =
function(){

const lien =  

`${location.origin}${location.pathname}?invite=${activeRoomId}`;  



if(  
    navigator.share  
){  


    navigator.share({  

        title:"Tafa",  

        text:"Rejoins ma chambre",  

        url:lien  

    });  


}else{  


    navigator.clipboard.writeText(lien);  


    alert(  
    "Lien copié !"  
    );  


}

};

// ===============================
// LIEN INVITATION AUTOMATIQUE
// ===============================

function verifierLienInvitationDirect(){

const params =  
new URLSearchParams(  
    window.location.search  
);  



const id =  
params.get("invite");  



if(id){  


    history.replaceState(  

    {},  

    document.title,  

    location.pathname  

    );  



    setTimeout(()=>{  


        actionRejoindreChambre(id);  


    },1000);  



}

}

// ===============================
// DECONNEXION
// ===============================

document.addEventListener(
"click",

e=>{

if(  
    e.target.closest("#logoutBtn")  
){  


    signOut(auth)  

    .then(()=>{  


        location.href="index.html";  


    });  


}

});

