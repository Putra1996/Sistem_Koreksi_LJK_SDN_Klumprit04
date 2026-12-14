// Core scoring model: every answer/key value holds one field per question
// number, and a field may carry several letters ("CD").

// ---- state for the multi-answer switch + the typed key --------------------
must(
  'multi-state',
  '[j,G]=T.useState(""),[F,Z]=T.useState(30)',
  '[j,G]=T.useState(""),[aaa,aab]=T.useState(function(){try{return localStorage.getItem("sdn04_multi_answer")==="true"}catch(e){return!1}}),[aak,aal]=T.useState(!1),[F,Z]=T.useState(30)'
);

must(
  'multi-persist',
  'F===0?0:Math.round(Md/F*100),[Md,F]),nh=',
  'F===0?0:Math.round(Md/F*100),[Md,F]),aac=T.useEffect(function(){try{localStorage.setItem("sdn04_multi_answer",aaa?"true":"false")}catch(e){}},[aaa]),nh='
);

// ---- pad only when the text uses separators; "AB CD" must not merge ------
must(
  'pad-effect',
  'T.useEffect(()=>{let m=re;m.length<F&&(m=m.padEnd(F,"-"),tt(m))},[F,re])',
  'T.useEffect(function(){var m=SDN04_PAD(re,F);m!==re&&tt(m)},[F,re])'
);

// ---- padded live key ------------------------------------------------------
must(
  'key-memo',
  'const Pr=T.useMemo(()=>j.substring(0,F).padEnd(F,"-"),[j,F])',
  'const Pr=T.useMemo(function(){return SDN04_PAD(j,F)},[j,F])'
);

// ---- typing a letter on a number: additive when multi mode is on ---------
must(
  'set-answer',
  'Uo=(m,A)=>{const D=re.split("");for(;D.length<F;)D.push("-");D[m-1]=A,tt(D.join(""))}',
  'Uo=(m,A)=>{tt(aaa||SDN04_IS_MULTI(SDN04_ROW(Pr,m-1))?SDN04_SET(re,F,m,A):SDN04_JOIN(SDN04_SPLIT(re,F).map(function(x,i2){return i2===m-1?SDN04_CANON(A):x})))}'
);

// ---- keyboard input: no auto-advance while multi answers are on ----------
must(
  'keyboard-advance',
  'if(["A","B","C","D","E"].includes(A))m.preventDefault(),Uo(Ut,A),Ut<F&&dr(Ut+1);',
  'if(["A","B","C","D","E"].includes(A)){m.preventDefault(),Uo(Ut,A);if(!aaa&&!SDN04_IS_MULTI(SDN04_ROW(Pr,Ut-1))&&Ut<F)dr(Ut+1);}'
);

// ---- scoring: compare answer sets ---------------------------------------
must(
  'score-detail',
  'for(let V=0;V<F;V++){const ne=Pr[V]||"-",q=re[V]||"-",X=q===ne&&ne!=="-";X&&m++,A.push({no:V+1,k:ne,s:q==="-"?"Kosong":q,isSkip:q==="-",ok:X})}',
  'for(let V=0;V<F;V++){const ne=SDN04_ROW(Pr,V),q=SDN04_ROW(re,V),X=SDN04_CHECK(ne,q);X&&m++,A.push({no:V+1,k:SDN04_ANS(ne),s:SDN04_ANS(q),isSkip:q==="-",ok:X,multi:SDN04_IS_MULTI(ne)||SDN04_IS_MULTI(q)})}'
);

// ---- answered counter + audit jump --------------------------------------
must(
  'filled-counter',
  'Md=T.useMemo(()=>{let m=0;for(let A=0;A<F;A++){const D=re[A];D&&D!=="-"&&m++}return m},[re,F])',
  'Md=T.useMemo(function(){return SDN04_SPLIT(re,F).filter(function(x){return SDN04_CANON(x)!=="-"}).length},[re,F])'
);

must(
  'audit-jump',
  'nh=()=>{const A=re.split("").findIndex((D,V)=>V<F&&D==="-");',
  'nh=()=>{const A=SDN04_FILLED(re,F)?-1:SDN04_SPLIT(re,F).findIndex(function(x){return SDN04_CANON(x)==="-"}),V=A;'
);

// ---- item analysis ------------------------------------------------------
must(
  'item-analysis',
  'let ye=0;m.forEach(Fe=>{(Fe.jawabanSiswa||"")[X]===pe&&ye++});',
  'let ye=0;m.forEach(Fe=>{SDN04_CHECK(pe,SDN04_ROW(Fe.jawabanSiswa||"",X))&&ye++});'
);

// ---- saved rows ---------------------------------------------------------
must(
  'save-answer',
  'jawabanSiswa:re,kunciDipakai:Pr,',
  'jawabanSiswa:SDN04_PAD(re,F),kunciDipakai:SDN04_PAD(Pr,F),'
);

must(
  'sheets-row',
  'Te,ae,oo,re,$o];',
  'Te,ae,oo,SDN04_PAD(re,F),$o];'
);

// ---- manual score edit on the ranking page ------------------------------
must(
  'edit-answer',
  'const D=prompt(`Ubah jawaban PG siswa (Maks ${F} karakter):`,A.jawabanSiswa||"");',
  'const D=prompt(`Ubah jawaban PG siswa (${F} nomor; pakai + untuk jawaban ganda, mis. A+C):`,SDN04_HUMAN(A.jawabanSiswa||"",F));'
);

must(
  'edit-answer-pad',
  'const ne=D.toUpperCase().replace(/[^ABCDE-]/g,"").slice(0,F).padEnd(F,"-");let q=0;for(let je=0;je<F;je++)ne[je]===Pr[je]&&Pr[je]!=="-"&&q++;',
  'const ne=SDN04_PAD(D,F);let q=0;for(let je=0;je<F;je++)SDN04_CHECK(SDN04_ROW(Pr,je),SDN04_ROW(ne,je))&&q++;'
);

// ---- worksheet analysis + two-student comparison -----------------------
must(
  'journal-length',
  'const q=ne.jawabanSiswa.length,X=ne.kunciDipakai.length,pe=Math.min(q,X);for(let ye=0;ye<pe;ye++){const Pe=ne.jawabanSiswa[ye],je=ne.kunciDipakai[ye];if(Pe==="-"||!Pe.trim())continue;',
  'const pe=Math.max(SDN04_KEYLEN(ne.jawabanSiswa),SDN04_KEYLEN(ne.kunciDipakai));for(let ye=0;ye<pe;ye++){const Pe=SDN04_ROW(ne.jawabanSiswa,ye),je=SDN04_ROW(ne.kunciDipakai,ye);if(Pe==="-")continue;'
);

must(
  'journal-match',
  'm[Fe].total+=1,Pe===je&&(m[Fe].correct+=1)',
  'm[Fe].total+=1,SDN04_CHECK(je,Pe)&&(m[Fe].correct+=1)'
);

must(
  'compare-count',
  '(()=>{let m=0,A=0;const D=F,V=ba.jawabanSiswa||"",ne=da.jawabanSiswa||"";for(let X=0;X<D;X++){const pe=V[X]||"-",ye=ne[X]||"-";pe===ye?m++:A++}',
  '(()=>{let m=0,A=0;const D=F;for(let X=0;X<D;X++){SDN04_CANON(SDN04_ROW(ba.jawabanSiswa||"",X))===SDN04_CANON(SDN04_ROW(da.jawabanSiswa||"",X))?m++:A++}'
);

must(
  'compare-rows',
  'const D=A+1,V=(ba.jawabanSiswa||"")[A]||"-",ne=(da.jawabanSiswa||"")[A]||"-",q=(ba.kunciDipakai||da.kunciDipakai||Pr||"")[A]||"-",X=V===q&&q!=="-",pe=ne===q&&q!=="-",ye=V!==ne;',
  'const D=A+1,V=SDN04_ROW(ba.jawabanSiswa||"",A),ne=SDN04_ROW(da.jawabanSiswa||"",A),q=SDN04_ROW(ba.kunciDipakai||da.kunciDipakai||Pr||"",A),X=SDN04_CHECK(q,V),pe=SDN04_CHECK(q,ne),ye=SDN04_CANON(V)!==SDN04_CANON(ne),vV=SDN04_ANS(V),vN=SDN04_ANS(ne),vQ=SDN04_ANS(q);'
);
