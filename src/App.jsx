// npm install lucide-react firebase

import React, { useState, useEffect } from 'react';
import { Check, X, Home, ChevronRight, BookOpen, AlertCircle, Play, RotateCcw, Save } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';

// ==========================================
// Firebase Configuration (DO NOT HARDCODE VALUES)
// ==========================================
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// ==========================================
// Constants & Data
// ==========================================
const APP_ID = "QuizApp_6_6";

// 問題集データ (全16問収録)
// ※図解などはHTML/テキストで代替表現しています
const quizData = [
  {
    id: 1,
    title: "問題 1 事業再編",
    text: "事業再編に関する次の文中の空欄Ａ～Ｄに入る語句の組み合わせとして、最も適切なものを下記の解答群から選べ。\n\n事業再編には様々な形態があり、（　Ａ　）、（　Ｂ　）、（　Ｃ　）と（　Ｄ　）、事業譲渡に分類できる。（　Ａ　）は、2つ以上の会社が統合することであるが、（　Ｂ　）は、会社が事業の一部または全部を他の会社に承継させることであり、これによって、事業を切り離すことができる。\n（　Ｃ　）と（　Ｄ　）は、株式会社が株式の全部を他の会社に承継させることであり、親会社と子会社の関係を作ることができる。（　Ｃ　）では既存の会社が株式を承継するのに対して、（　Ｄ　）では新たな会社を設立して株式を承継させる。",
    choices: [
      "Ａ：合併　Ｂ：会社分割　Ｃ：株式交換　Ｄ：株式移転",
      "Ａ：合併　Ｂ：会社分割　Ｃ：株式移転　Ｄ：株式交換",
      "Ａ：会社分割　Ｂ：合併　Ｃ：株式交換　Ｄ：株式移転",
      "Ａ：会社分割　Ｂ：合併　Ｃ：株式移転　Ｄ：株式交換"
    ],
    answer: 0,
    explanation: "Ａ～Ｄに入る語句は次のようになります。\nＡ：合併\n「2つ以上の会社が統合」の部分から会社分割ではなく「合併」であると分かります。なお、合併には、吸収合併と新設合併がある点も注意して下さい。\nＢ：会社分割\n「事業を切り離すことができる」という部分から、合併ではなく「会社分割」であると分かります。\nＣ：株式交換、Ｄ：株式移転\n株式交換も株式移転も、株式の全部を他の会社に承継させることです。「新たな会社が設立される」のは「株式移転」の方です。",
    important: [
      "本問では事業再編について問われています。",
      "事業再編には、様々な形態があります。この分野はそれぞれの形態を混同することなく正確に理解することが大切です。",
      "空欄問題を解く際には、空欄の前後のキーワードを見落とさないことが大切です。"
    ]
  },
  {
    id: 2,
    title: "問題 2 合併1",
    text: "合併に関する説明として、最も適切なものはどれか。",
    choices: [
      "合併の当事会社は、合併契約の内容等を記載した書面または電磁的記録を、本店に一定期間備え置かなければならない。",
      "吸収合併は複数の会社のうち1つの会社が存続し、残りの会社は消滅する。合併後に存続する会社が、合併による消滅会社の権利義務の一部を承継する。",
      "新設合併とは、株式会社がその発行済株式の全部を新たに設立する株式会社に取得させることをいう。",
      "吸収合併では、両会社の株式比率等利害調整が複雑になるため、実際には合併の多くは新設合併となっている。"
    ],
    answer: 0,
    explanation: "ア ○：記述は適切です。\nイ ×：A社がB社を吸収合併するケースでは、A社はB社の権利義務の一部ではなく「全部」を承継します。\nウ ×：記述は「株式移転」に関する説明です。\nエ ×：新設合併では会社の設立や許認可の再取得などの事務手続きが複雑になるため、実際には合併の多くは「吸収合併」となっています。",
    important: [
      "合併には吸収合併と新設合併があります。",
      "【新設合併】新たな会社を新設し、元の会社は消滅するもの。",
      "【吸収合併】複数の会社のうち1つの会社が存続し、残りの会社は消滅するもの。"
    ]
  },
  {
    id: 3,
    title: "問題 3 合併2",
    text: "合併に関する説明として、最も適切なものはどれか。",
    choices: [
      "合併をするためには、合併契約について常に株主総会の特別決議による承認を受けることが必要になる。",
      "合併に反対する株主は、原則として株式買取請求権を持ち、これにより、株主が自分の保有する株式の買取を、会社に請求することができる。",
      "合併をするためには、会社は債権者保護手続きが必要になる。債権者保護手続きでは、債権者が異議を申し立てた場合は、会社は合併ができない。",
      "合併では、株式会社は、持分会社も含めて合併できるが、持分会社同士では合併することができない。"
    ],
    answer: 1,
    explanation: "ア ×：簡易組織再編という手続きなど、例外があるため「常に」という部分が不適切です。\nイ ○：合併に反対する株主は、原則として株式買取請求権を持ちます。\nウ ×：債権者が異議を申し立てた場合は、会社は債務の弁済などをすることが必要になりますが、合併自体はできます。\nエ ×：持分会社同士でも合併することができます。",
    important: [
      "合併をするためには、合併契約について原則として株主総会の特別決議による承認を受けることが必要です。",
      "合併に反対する株主は、原則として株式買取請求権を持ちます。",
      "合併をするためには、会社は債権者保護手続きが必要です。"
    ]
  },
  {
    id: 4,
    title: "問題 4 会社分割1",
    text: "会社分割に関する説明として、最も不適切なものはどれか。",
    choices: [
      "会社分割は、会社が事業の一部または全部を、他の会社に承継させることであり、吸収分割と新設分割という2つの種類がある。",
      "吸収分割は、分割した事業を別の会社が承継する方法であり、事業を他の会社に売却したい時などに使われる。",
      "新設分割は、分割した事業を新しく設立した会社が承継する方法であり、事業を切り離して分社化したい時などに使われる。",
      "新設分割では、新しく設立した新設会社が発行した全ての株式は、事業を分割した会社に割り当てられるが、事業を分割した会社と新設会社との間に完全親会社と完全子会社の関係が成立するとは限らない。"
    ],
    answer: 3,
    explanation: "ア ○：適切です。\nイ ○：吸収分割の説明として適切です。\nウ ○：新設分割の説明として適切です。\nエ ×：新設分割では、分割会社が新設会社の株式を全て所有するため、「完全親会社と完全子会社の関係」が成立します。",
    important: [
      "【吸収分割】分割した事業を別の会社が承継する方法",
      "【新設分割】分割した事業を新しく設立した会社が承継する方法"
    ]
  },
  {
    id: 5,
    title: "問題 5 会社分割2",
    text: "会社分割に関する次の文中の空欄Ａ～Ｄに入る語句の組み合わせとして、最も適切なものを下記の解答群から選べ。\n\n会社分割を行う場合は、労働者に与える影響が大きいため、（　Ａ　）法によって労働者が保護されている。\nまず、会社分割を理由に労働者を解雇することはできない。\n分割する事業に従事する労働者は、原則として事業と一緒に承継される。この場合、労働者本人の同意（　Ｂ　）とされている。また、分割する事業に従事する労働者が、事業と一緒に承継（　Ｃ　）場合は、労働者は異議を申し立てることができ、この場合は事業と一緒に承継（　Ｄ　）。",
    choices: [
      "Ａ：労働契約承継　Ｂ：は不要　Ｃ：されない　Ｄ：される",
      "Ａ：労働契約承継　Ｂ：が必要　Ｃ：されない　Ｄ：される",
      "Ａ：労働契約承継　Ｂ：は不要　Ｃ：される　Ｄ：されない",
      "Ａ：労働基準　Ｂ：は不要　Ｃ：されない　Ｄ：される"
    ],
    answer: 0,
    explanation: "Ａ：労働契約承継法が規定されています。\nＢ：は不要。分割する事業に従事する労働者は、原則として事業と一緒に承継され、同意は不要とされます。\nＣ：されない、Ｄ：される。事業と一緒に承継されない場合は、異議を申し立てることができ、この場合は事業と一緒に承継されます。",
    important: [
      "会社分割は労働者の権利関係に影響が大きいため、労働契約承継法で規定されています。"
    ]
  },
  {
    id: 6,
    title: "問題 6 株式交換と株式移転1",
    text: "株式交換と株式移転に関する説明として、最も不適切なものはどれか。",
    choices: [
      "株式交換は、ある会社の株主が所有している全ての株式を、他の会社の株式と交換する方法であり、これにより、既存の2社が完全親会社と完全子会社の関係になる。",
      "株式交換は、複数の会社の場合でも行うことができ、この場合は、親会社が1社新設され、もとの会社は全て子会社となる。",
      "株式移転を利用すると、持株会社を作ることができ、持株会社は、企業グループの親会社として、子会社を支配することになる。",
      "株式移転を行う場合には、株式移転計画を作成し、原則として株主総会の特別決議による承認を受けることが必要である。"
    ],
    answer: 1,
    explanation: "ア ○：株式交換の説明として適切です。\nイ ×：これは「株式移転」の説明です。親会社が新設されるのは株式移転です。\nウ ○：株式移転の説明として適切です。\nエ ○：原則として株主総会の特別決議による承認が必要です。",
    important: [
      "【株式交換】既存の2社が完全親会社と完全子会社の関係になる方法。",
      "【株式移転】新たに会社を設立し、新設した会社が親会社となる方法。"
    ]
  },
  {
    id: 7,
    title: "問題 7 株式交換と株式移転2",
    text: "株式交換と株式移転に関する説明として、最も不適切なものはどれか。",
    choices: [
      "株式交換や株式移転に反対する株主は、原則として株式買取請求権を持つ。",
      "株式交換や株式移転では原則として債権者保護手続きは必要ない。",
      "株式交換や株式移転を行う場合には、原則として株主総会の特別決議による承認を受けることが必要である。",
      "株式交換や株式移転では、完全親会社になれるのは、株式会社と持分会社の一種である合同会社で、完全子会社になれるのは株式会社のみである。"
    ],
    answer: 3,
    explanation: "ア ○：反対する株主は、株式買取請求権を持ちます。\nイ ○：会社の財産状態が変わらないため、原則として債権者保護手続きは必要ありません。\nウ ○：原則として株主総会の特別決議が必要です。\nエ ×：株式交換では完全親会社に合同会社もなれますが、株式移転では、完全親会社・完全子会社ともに「株式会社だけ」しか認められていません。",
    important: [
      "株式交換と株式移転の利害関係者は債権者と株主です。横断的に理解しておきましょう。"
    ]
  },
  {
    id: 8,
    title: "問題 8 事業譲渡",
    text: "事業譲渡に関する説明として、最も不適切なものはどれか。",
    choices: [
      "事業の譲渡会社は、別段の意思表示がない限り同一市町村および隣接市町村において、20年間の競業の禁止の義務を負う。",
      "事業を全部譲渡する場合や、事業のうち重要な一部を譲渡する場合には、譲渡会社において株主総会の特別決議の承認が必要になる。",
      "事業譲渡に反対する株主は、原則として株式買取請求権を持つ。",
      "事業譲渡ができるのは、株式会社だけであり、持分会社との間では行うことができない。"
    ],
    answer: 3,
    explanation: "ア ○：20年間の競業禁止義務を負います。\nイ ○：事業の全部、または重要な一部の譲渡には株主総会の特別決議が必要です。\nウ ○：反対株主は株式買取請求権を持ちます。\nエ ×：事業譲渡は、株式会社だけでなく、持分会社との間でも自由に行うことができます。",
    important: [
      "事業譲渡は、会社の事業の全部または一部を他の会社に譲渡することです。"
    ]
  },
  {
    id: 9,
    title: "問題 9 会社分割と事業譲渡",
    text: "会社分割と事業譲渡の相違に関する説明として、最も適切なものはどれか。",
    choices: [
      "会社分割をするためには、必ず株主総会の特別決議による承認を受けることが必要だが、事業譲渡を行うにあたっては、株主総会の決議が不要な場合がある。",
      "会社分割では分割対象事業に従事する従業員を承継会社に引き継ぐ場合は、個々の従業員の同意が不要であるが、事業譲渡では譲渡対象事業に従事する従業員を譲受会社が引き継ぐ場合は個々の従業員の同意が必要である。",
      "会社分割では分割対象事業の債務の移転に際して債権者保護手続きが必要となるが、事業譲渡では個々の債権者から同意を得ずに譲渡対象事業の債務を移転することができる。",
      "会社分割では譲渡対象事業の対価として必ず株式を発行しなければならないが、事業譲渡の対価は金銭とすることが可能である。"
    ],
    answer: 1,
    explanation: "ア ×：会社分割にも簡易組織再編などの例外があり「必ず」ではありません。\nイ ○：会社分割では原則として労働契約承継法により同意不要で引き継がれますが、事業譲渡では個別の同意（再雇用契約など）が必要です。\nウ ×：事業譲渡では債務移転のために債権者ごとに個別に同意を得る必要があります。\nエ ×：会社分割においても対価の柔軟化が認められており、必ずしも株式である必要はありません。",
    important: [
      "【対価】事業譲渡は原則金銭。会社分割は原則株式。",
      "【債権者保護】会社分割は必要。事業譲渡は不要だが債務移転には個別同意が必要。",
      "【労働者】事業譲渡は個別交渉が必要。会社分割は労働契約承継法に従う。"
    ]
  },
  {
    id: 10,
    title: "問題 10 簡易組織再編",
    text: "簡易組織再編に関する説明として、最も不適切なものはどれか。",
    choices: [
      "吸収合併において、合併の対価として交付する株式などの財産価額の合計が、存続会社の純資産額の5分の1を超えない場合、存続会社では簡易組織再編が認められる。",
      "吸収分割において、分割の対価として交付する株式などの財産価額の合計が、承継会社の純資産額の5分の1を超えない場合、承継会社では簡易組織再編が認められる。",
      "新設分割において、分割する資産の帳簿価額の合計が、分割会社の純資産額の5分の1を超えない場合、分割会社では簡易組織再編が認められる。",
      "株式交換において、完全子会社の株主に交付する株式などの財産価額の合計が、完全親会社の純資産額の5分の1を超えない場合、完全親会社では簡易組織再編が認められる。"
    ],
    answer: 2,
    explanation: "ウ ×：新設分割・吸収分割ともに、分割会社で簡易組織再編が認められる要件は、分割する資産の帳簿価額の合計が「総資産額」の5分の1以下までです。純資産額ではなく総資産額が基準となります。",
    important: [
      "組織再編の規模が小さい場合には、株主総会の承認が不要となる「簡易組織再編」という手続きが認められています。"
    ]
  },
  {
    id: 11,
    title: "問題 11 略式組織再編",
    text: "略式組織再編に関する次の文中の空欄Ａ～Ｄに入る語句の組み合わせとして、最も適切なものを下記の解答群から選べ。\n\n略式組織再編は、親会社が（　Ａ　）以上の株式を保有している子会社において、組織再編の際の株主総会の承認を不要とする制度である。\nただし、子会社が（　Ｂ　）会社であって、その株式の発行や移転を伴う組織再編を行う場合は、略式組織再編は利用できない。\nまた、略式組織再編には、子会社の（　Ｃ　）を保護するための規定がある。略式組織再編の差止め請求を行うことができる。",
    choices: [
      "Ａ：9割　Ｂ：株式譲渡制限　Ｃ：少数株主",
      "Ａ：9割　Ｂ：公開　Ｃ：債権者",
      "Ａ：8割　Ｂ：公開　Ｃ：少数株主",
      "Ａ：5割　Ｂ：株式譲渡制限　Ｃ：債権者"
    ],
    answer: 0,
    explanation: "Ａ：9割。親会社が9割以上の株式を保有する子会社であること。\nＢ：株式譲渡制限。子会社が株式譲渡制限会社の場合は利用不可のケースがあります。\nＣ：少数株主。少数株主を保護するための規定があります。",
    important: [
      "略式組織再編は、親会社が9割以上の株式を保有している特別支配会社である場合に利用できる制度です。"
    ]
  },
  {
    id: 12,
    title: "問題 12 対価の柔軟化",
    text: "組織再編における対価に関する説明として、最も適切なものはどれか。",
    choices: [
      "吸収合併における対価は、株式に限られて、金銭を対価とすることはできない。",
      "三角合併では、現金を必要とせずに別の会社を買収できる。",
      "事業譲渡の対価は金銭でなければならず、譲受会社の株式を用いることはできない。",
      "株式交換における対価は株式に限られていて、金銭を対価とすることはできない。"
    ],
    answer: 1,
    explanation: "ア ×：対価の柔軟化が認められており、金銭も可能です。\nイ ○：三角合併は親会社の株式を対価として使用するため、現金を必要とせずに買収が可能です。\nウ ×：事業譲渡でも金銭以外の株式や財産を対価とすることは可能です。\nエ ×：株式交換でも金銭を対価とすることが可能です。",
    important: [
      "吸収合併、吸収分割、株式交換においては対価の柔軟化が認められています。",
      "三角合併は、子会社が対象会社を吸収合併する際に、対価として親会社の株式を交付する手法です。"
    ]
  },
  {
    id: 13,
    title: "問題 13 持分会社1",
    text: "持分会社を株式会社と対比した記述として、最も不適切なものはどれか。",
    choices: [
      "持分会社も株式会社と同じように、定款を作成して、公証人の認証を受けなければならない。",
      "株式会社への出資は財産出資のみであるが、持分会社の無限責任社員は、財産出資以外にも労務や信用による出資が認められている。",
      "株式会社では株主総会と取締役は必置機関であるが、持分会社は、取締役や監査役などの機関は無い。",
      "株式会社では、出資者の権利を株式と呼ぶが、持分会社では、社員の地位を持分と呼ぶ。"
    ],
    answer: 0,
    explanation: "ア ×：持分会社も定款を作成しなければなりませんが、株式会社と違い「公証人の認証は不要」です。\nイ ○：無限責任社員には労務や信用による出資が認められています。\nウ ○：持分会社には柔軟な機関設計が可能で、取締役や監査役などの必置機関はありません。\nエ ○：持分会社では出資者の地位を「持分」と呼びます。",
    important: [
      "【持分会社の種類と特徴】",
      "合名会社：無限責任社員のみ。過半数で意思決定。",
      "合資会社：無限責任社員と有限責任社員。",
      "合同会社：有限責任社員のみ。自治範囲が広く設立が簡単。"
    ]
  },
  {
    id: 14,
    title: "問題 14 持分会社2",
    text: "合同会社に関する記述として、最も適切なものはどれか。",
    choices: [
      "合同会社は、有限責任社員と無限責任社員から構成される。",
      "合同会社は、設立などの手続きが株式会社より簡素であり、創業などで活用することができる。",
      "合同会社は、社員は原則として業務執行社員となるが、業務執行社員を定款で定めることはできない。",
      "3種類の持分会社の間の種類変更も相互に行うことができるが、持分会社から株式会社に組織変更することはできない。"
    ],
    answer: 1,
    explanation: "ア ×：合同会社は「有限責任社員からのみ」構成されます。\nイ ○：株式会社よりも設立手続きが簡単で、ベンチャー企業などで活用されます。\nウ ×：業務執行社員を「定款で定めること」もできます。\nエ ×：持分会社と株式会社は、相互に組織変更することができます。",
    important: [
      "合同会社は、日本版LLC（Limited Liability Company）とも呼ばれ、出資者の責任が有限責任でありながら、柔軟な内部自治が可能な会社形態です。"
    ]
  },
  {
    id: 15,
    title: "問題 15 株式交付",
    text: "株式交付に関する記述として、最も適切なものはどれか。",
    choices: [
      "完全子会社とする場合でなければ、株式交付を利用することができない。",
      "株式交付親会社は、株式交付計画の内容等を記載した書面を本店に一定期間備え置かなければならない。",
      "株式交付親会社は、株式交付の効力の発生日の前日までに、株式交付計画に関して株主総会の普通決議で承認されなければならない。",
      "株式交付親会社は原則として、債権者保護手続きが必要である。"
    ],
    answer: 1,
    explanation: "ア ×：完全子会社を予定する場合でなくても利用することができます（完全子会社化必須なのは株式交換）。\nイ ○：株式交付計画の事前備置義務があります。\nウ ×：株主総会の「特別決議」による承認が必要です。\nエ ×：原則として債権者保護手続きは「不要」です。",
    important: [
      "株式交付制度は、他の株式会社を自社の子会社とするために、自社の株式等を対価として交付する制度です。"
    ]
  },
  {
    id: 16,
    title: "問題 16 組合",
    text: "有限責任事業組合に関する説明として、最も適切なものはどれか。",
    choices: [
      "有限責任事業組合は、個人のみが出資して、共同で事業を行うための契約である。",
      "有限責任事業組合は、有限責任の出資者による自治を行い、法人格を持つ。",
      "有限責任事業組合は、組合自体には課税されることはなく、組合員に直接課税される。",
      "有限責任事業組合は、合併等の事業再編、株式会社への移行等ができる点で、合同会社と同様である。"
    ],
    answer: 2,
    explanation: "ア ×：個人または法人が出資することができます。\nイ ×：有限責任事業組合（LLP）は「法人ではありません」。\nウ ○：パススルー課税が認められており、組合自体には課税されず組合員に直接課税されます。\nエ ×：法人格が無いため、合併や組織変更はできません。",
    important: [
      "有限責任事業組合（LLP）は、法人格を持たないため組織変更はできませんが、パススルー課税が適用される特徴があります。"
    ]
  }
];

// ==========================================
// Main Application Component
// ==========================================
export default function App() {
  const [view, setView] = useState("login"); // "login", "home", "quiz", "result", "history"
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [userData, setUserData] = useState({
    history: {},      // { questionId: isCorrect (boolean) }
    reviewFlags: {},  // { questionId: true/false }
    progress: { index: 0, mode: "all" }
  });

  const [currentMode, setCurrentMode] = useState("all");
  const [quizList, setQuizList] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  const [selectedChoice, setSelectedChoice] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);

  // ------------------------------------------
  // Firebase Data Handling
  // ------------------------------------------
  const loadUserData = async (uid) => {
    setLoading(true);
    try {
      await signInAnonymously(auth);
      const docRef = doc(db, APP_ID, uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setUserData({
          history: data.history || {},
          reviewFlags: data.reviewFlags || {},
          progress: data.progress || { index: 0, mode: "all" }
        });
        console.log("Data loaded from Firestore:", data);
      } else {
        const initialData = { history: {}, reviewFlags: {}, progress: { index: 0, mode: "all" } };
        await setDoc(docRef, initialData);
        setUserData(initialData);
        console.log("New user data created.");
      }
      setView("home");
    } catch (err) {
      console.error("Firebase Error:", err);
      setErrorMsg("データの読み込みに失敗しました。設定を確認してください。");
    }
    setLoading(false);
  };

  const saveToFirestore = async (newData) => {
    if (!userId) return;
    try {
      const docRef = doc(db, APP_ID, userId);
      await setDoc(docRef, newData, { merge: true });
      console.log("Data saved successfully.");
    } catch (err) {
      console.error("Save Error:", err);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (userId.trim() === "") return;
    loadUserData(userId.trim());
  };

  // ------------------------------------------
  // Quiz Flow Logic
  // ------------------------------------------
  const prepareQuizList = (mode) => {
    let list = [];
    if (mode === "all") {
      list = [...quizData];
    } else if (mode === "wrong") {
      list = quizData.filter(q => userData.history[q.id] === false);
    } else if (mode === "review") {
      list = quizData.filter(q => userData.reviewFlags[q.id] === true);
    }
    return list;
  };

  const startQuiz = async (mode, startIndex = 0) => {
    const list = prepareQuizList(mode);
    if (list.length === 0) {
      alert("対象の問題がありません。");
      return;
    }
    setQuizList(list);
    setCurrentMode(mode);
    setCurrentIndex(startIndex);
    setSelectedChoice(null);
    setShowExplanation(false);
    setView("quiz");

    // Save initial progress
    const newUserData = {
      ...userData,
      progress: { index: startIndex, mode: mode }
    };
    setUserData(newUserData);
    await saveToFirestore(newUserData);
  };

  const resumeQuiz = () => {
    startQuiz(userData.progress.mode, userData.progress.index);
  };

  const resetProgressAndStart = (mode) => {
    startQuiz(mode, 0);
  };

  const handleAnswer = async (choiceIndex) => {
    if (showExplanation) return;
    setSelectedChoice(choiceIndex);
    setShowExplanation(true);

    const q = quizList[currentIndex];
    const isCorrect = (choiceIndex === q.answer);

    const newHistory = { ...userData.history, [q.id]: isCorrect };
    const newUserData = { ...userData, history: newHistory };
    
    setUserData(newUserData);
    await saveToFirestore({ history: newHistory });
  };

  const toggleReview = async () => {
    const q = quizList[currentIndex];
    const currentFlag = userData.reviewFlags[q.id] || false;
    const newFlags = { ...userData.reviewFlags, [q.id]: !currentFlag };
    
    const newUserData = { ...userData, reviewFlags: newFlags };
    setUserData(newUserData);
    await saveToFirestore({ reviewFlags: newFlags });
  };

  const handleNext = async () => {
    if (currentIndex + 1 < quizList.length) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      setSelectedChoice(null);
      setShowExplanation(false);

      const newUserData = { ...userData, progress: { index: nextIndex, mode: currentMode } };
      setUserData(newUserData);
      await saveToFirestore({ progress: newUserData.progress });
    } else {
      // Finished
      const newUserData = { ...userData, progress: { index: 0, mode: "all" } };
      setUserData(newUserData);
      await saveToFirestore({ progress: newUserData.progress });
      setView("result");
    }
  };

  const returnHome = () => {
    setView("home");
  };

  // ------------------------------------------
  // UI Renderers
  // ------------------------------------------
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50 text-gray-700">
        <div className="animate-pulse flex flex-col items-center">
          <BookOpen size={48} className="mb-4 text-blue-500" />
          <p className="text-xl font-bold">データを読み込み中...</p>
        </div>
      </div>
    );
  }

  if (view === "login") {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-100 px-4">
        <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full">
          <h1 className="text-2xl font-bold text-center text-gray-800 mb-6 flex items-center justify-center gap-2">
            <BookOpen className="text-blue-600" /> スマート問題集
          </h1>
          <p className="text-gray-600 text-sm mb-6 text-center">
            学習データをクラウドに保存・同期します。<br/>ユーザーID（合言葉）を入力してください。
          </p>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="text"
              placeholder="例: my-secret-id-001"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              required
            />
            {errorMsg && <p className="text-red-500 text-sm text-center">{errorMsg}</p>}
            <button
              type="submit"
              className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition"
            >
              学習を始める
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (view === "home") {
    const hasProgress = userData?.progress?.index > 0;
    
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-gray-800">事業再編と持分会社</h2>
              <p className="text-sm text-gray-500 mt-1">ログイン中: {userId}</p>
            </div>
            <button onClick={() => setView("history")} className="text-blue-600 hover:text-blue-800 font-semibold text-sm flex items-center gap-1">
              学習履歴 <ChevronRight size={16} />
            </button>
          </div>

          {hasProgress && (
            <div className="bg-blue-50 border border-blue-200 p-6 rounded-xl shadow-sm">
              <h3 className="text-blue-800 font-bold mb-2 flex items-center gap-2">
                <AlertCircle size={20} /> 学習の続きから再開
              </h3>
              <p className="text-blue-700 text-sm mb-4">
                前回は「{userData.progress.mode === "all" ? "すべての問題" : userData.progress.mode === "wrong" ? "前回不正解" : "要復習"}」の 
                <span className="font-bold"> 第 {userData.progress.index + 1} 問目 </span> まで進んでいます。
              </p>
              <div className="flex gap-3">
                <button
                  onClick={resumeQuiz}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-bold hover:bg-blue-700 flex items-center justify-center gap-2"
                >
                  <Play size={18} /> 続きから再開
                </button>
                <button
                  onClick={() => resetProgressAndStart(userData.progress.mode)}
                  className="flex-1 bg-white text-blue-600 border border-blue-600 py-2 rounded-lg font-bold hover:bg-blue-50 flex items-center justify-center gap-2"
                >
                  <RotateCcw size={18} /> 最初から
                </button>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <button
              onClick={() => resetProgressAndStart("all")}
              className="w-full bg-white border border-gray-300 p-4 rounded-xl shadow-sm hover:shadow-md transition text-left flex justify-between items-center"
            >
              <div>
                <h3 className="font-bold text-gray-800 text-lg">すべての問題 ({quizData.length}問)</h3>
                <p className="text-sm text-gray-500">初めから順番に全問学習します。</p>
              </div>
              <ChevronRight className="text-gray-400" />
            </button>

            <button
              onClick={() => resetProgressAndStart("wrong")}
              className="w-full bg-white border border-gray-300 p-4 rounded-xl shadow-sm hover:shadow-md transition text-left flex justify-between items-center"
            >
              <div>
                <h3 className="font-bold text-gray-800 text-lg">前回不正解の問題</h3>
                <p className="text-sm text-gray-500">間違えた問題のみを復習します。</p>
              </div>
              <ChevronRight className="text-gray-400" />
            </button>

            <button
              onClick={() => resetProgressAndStart("review")}
              className="w-full bg-white border border-gray-300 p-4 rounded-xl shadow-sm hover:shadow-md transition text-left flex justify-between items-center"
            >
              <div>
                <h3 className="font-bold text-gray-800 text-lg">要復習の問題</h3>
                <p className="text-sm text-gray-500">チェックをつけた問題を重点的に学習します。</p>
              </div>
              <ChevronRight className="text-gray-400" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (view === "quiz" && quizList.length > 0) {
    const q = quizList[currentIndex];
    const isCorrect = selectedChoice === q.answer;
    const isReview = userData.reviewFlags[q.id] || false;

    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <header className="bg-white shadow-sm sticky top-0 z-10">
          <div className="max-w-3xl mx-auto px-4 py-3 flex justify-between items-center">
            <button onClick={returnHome} className="text-gray-500 hover:text-gray-800">
              <Home size={24} />
            </button>
            <div className="text-sm font-bold text-gray-500">
              {currentIndex + 1} / {quizList.length}
            </div>
          </div>
          <div className="h-1 bg-gray-200">
            <div 
              className="h-1 bg-blue-500 transition-all duration-300"
              style={{ width: `${((currentIndex) / quizList.length) * 100}%` }}
            ></div>
          </div>
        </header>

        <main className="max-w-3xl mx-auto p-4 md:p-6 space-y-6 mt-4">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-lg font-bold text-gray-800 mb-4">{q.title}</h2>
            <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{q.text}</p>
          </div>

          <div className="space-y-3">
            {q.choices.map((choice, index) => {
              let btnClass = "w-full text-left p-4 rounded-xl border-2 transition-all ";
              if (!showExplanation) {
                btnClass += "bg-white border-gray-200 hover:border-blue-300 hover:bg-blue-50";
              } else {
                if (index === q.answer) {
                  btnClass += "bg-green-50 border-green-500 text-green-900";
                } else if (index === selectedChoice) {
                  btnClass += "bg-red-50 border-red-500 text-red-900";
                } else {
                  btnClass += "bg-gray-50 border-gray-200 opacity-50";
                }
              }

              return (
                <button
                  key={index}
                  disabled={showExplanation}
                  onClick={() => handleAnswer(index)}
                  className={btnClass}
                >
                  <div className="flex gap-3">
                    <span className="font-bold shrink-0">{["ア", "イ", "ウ", "エ"][index]}.</span>
                    <span className="leading-relaxed">{choice}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {showExplanation && (
            <div className="mt-8 animate-fade-in">
              <div className={`p-4 rounded-t-xl text-white font-bold text-xl flex items-center justify-center gap-2 ${isCorrect ? 'bg-green-500' : 'bg-red-500'}`}>
                {isCorrect ? <><Check size={28} /> 正解！</> : <><X size={28} /> 不正解...</>}
              </div>
              <div className="bg-white border border-t-0 p-6 rounded-b-xl shadow-sm space-y-6">
                
                <div>
                  <h3 className="font-bold text-gray-800 mb-2 border-b pb-2">解説</h3>
                  <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{q.explanation}</p>
                </div>

                {q.important && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <h4 className="font-bold text-yellow-800 mb-2 flex items-center gap-1">
                       ここが重要
                    </h4>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-yellow-900">
                      {q.important.map((imp, idx) => (
                        <li key={idx} className="whitespace-pre-wrap">{imp}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t">
                  <label className="flex items-center gap-2 cursor-pointer text-gray-700 hover:bg-gray-50 p-2 rounded">
                    <input 
                      type="checkbox" 
                      className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 cursor-pointer"
                      checked={isReview}
                      onChange={toggleReview}
                    />
                    <span className="font-bold">要復習にチェック</span>
                  </label>
                  <button
                    onClick={handleNext}
                    className="bg-blue-600 text-white font-bold py-3 px-8 rounded-lg shadow hover:bg-blue-700 transition flex items-center gap-2"
                  >
                    {currentIndex + 1 < quizList.length ? '次の問題へ' : '結果を見る'} <ChevronRight size={20} />
                  </button>
                </div>

              </div>
            </div>
          )}
        </main>
      </div>
    );
  }

  if (view === "result") {
    const correctCount = quizList.filter(q => userData.history[q.id] === true).length;
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50 px-4">
        <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full text-center space-y-6">
          <h2 className="text-3xl font-bold text-gray-800">学習完了！</h2>
          <div className="text-6xl my-6">🎉</div>
          <p className="text-xl text-gray-700">
            正答率: <span className="font-bold text-blue-600">{correctCount} / {quizList.length}</span> 問
          </p>
          <div className="pt-6 border-t space-y-3">
            <button
              onClick={returnHome}
              className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition"
            >
              ホームに戻る
            </button>
            <button
              onClick={() => setView("history")}
              className="w-full bg-gray-100 text-gray-700 font-bold py-3 rounded-lg hover:bg-gray-200 transition"
            >
              学習履歴を確認
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (view === "history") {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between mb-6 pb-4 border-b">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
               学習履歴・問題一覧
            </h2>
            <button onClick={returnHome} className="text-gray-500 hover:bg-gray-100 p-2 rounded-full">
              <X size={24} />
            </button>
          </div>

          <div className="space-y-3">
            {quizData.map(q => {
              const hist = userData?.history[q.id];
              const isReview = userData?.reviewFlags[q.id];
              return (
                <div key={q.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                  <div className="flex items-center gap-4">
                    <div className="w-8 flex justify-center">
                      {hist === true ? (
                        <Check className="text-green-500" size={24} />
                      ) : hist === false ? (
                        <X className="text-red-500" size={24} />
                      ) : (
                        <span className="text-gray-300">-</span>
                      )}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-800">{q.title}</h4>
                      {isReview && <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded font-bold">要復習</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return null;
}