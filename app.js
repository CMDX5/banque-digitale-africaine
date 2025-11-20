
const email=document.getElementById('email');
const password=document.getElementById('password');
const signup=document.getElementById('signup');
const login=document.getElementById('login');
const logout=document.getElementById('logout');
const dash=document.getElementById('dashboard');

signup.onclick=async()=>{ await auth.createUserWithEmailAndPassword(email.value,password.value).then(async cred=>{
 await db.collection('users').doc(cred.user.uid).set({name:email.value,kycStatus:'none'});
 await db.collection('wallets').doc(cred.user.uid).set({balance:0});
 alert("Compte créé");
});
};

login.onclick=async()=>{ await auth.signInWithEmailAndPassword(email.value,password.value); };

logout.onclick=()=>auth.signOut();

auth.onAuthStateChanged(async user=>{
 if(user){
  dash.style.display='block';
  document.getElementById('username').innerText=user.email;
  let w=await db.collection('wallets').doc(user.uid).get();
  document.getElementById('balance').innerText=w.data().balance;

  // load history
  let h=await db.collection('transactions').where('uid','==',user.uid).get();
  let list="";
  h.forEach(d=>{list+=d.data().label+" : "+d.data().amount+"<br>";});
  document.getElementById('history').innerHTML=list;

  // KYC status
  let u=await db.collection('users').doc(user.uid).get();
  document.getElementById('kycStatus').innerText="Statut: "+u.data().kycStatus;
 } else {
  dash.style.display='none';
 }
});

// add transaction
document.getElementById('addTx').onclick=async()=>{
 let user=auth.currentUser;
 let label=document.getElementById('txLabel').value;
 let amount=parseInt(document.getElementById('txAmount').value);
 await db.collection('transactions').add({uid:user.uid,label,amount});
 let wref=db.collection('wallets').doc(user.uid);
 let w=await wref.get();
 await wref.update({balance:w.data().balance+amount});
 alert("Opération ajoutée");
};

// KYC
document.getElementById('sendKYC').onclick=async()=>{
 let user=auth.currentUser;
 let docFile=document.getElementById('docFile').files[0];
 let selfie=document.getElementById('selfieFile').files[0];
 let docType=document.getElementById('docType').value;

 let docRef=storage.ref('kyc/'+user.uid+'/doc');
 let selfRef=storage.ref('kyc/'+user.uid+'/selfie');
 await docRef.put(docFile);
 await selfRef.put(selfie);
 let docURL=await docRef.getDownloadURL();
 let selfURL=await selfRef.getDownloadURL();
 await db.collection('kyc').doc(user.uid).set({docType,docURL,selfURL,status:'pending'});
 await db.collection('users').doc(user.uid).update({kycStatus:'pending'});
 alert("KYC envoyé");
};
