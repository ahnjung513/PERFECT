
// Firebase 모듈 불러오기
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";

// Firebase 프로젝트 설정
const firebaseConfig = {
    apiKey: "AIzaSyAyBpH3oydVKZLk3RluJIbzvG1lEHVNLYo",
    authDomain: "perfect-8a0f6.firebaseapp.com",
    projectId: "perfect-8a0f6",
    storageBucket: "perfect-8a0f6.firebasestorage.app",
    messagingSenderId: "321104193546",
    appId: "1:321104193546:web:07fe1a14f29426957d17f3"
};

// Firebase 초기화
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// URL에서 관람객 ID 가져오기
const params = new URLSearchParams(window.location.search);
const resultId = params.get("id");

// 결과 색상을 원본 액체 방울의 명암에 적용
const keys = ["knowledge", "achievement", "wealth", "beauty", "friendship", "health", "pleasure"];
const axisOrder = [1, 4, 3, 2, 5, 6, 0];
const pigment = {"e8fff0":.78,"d3ffdd":.38,"c1fccb":0,"a7edbf":-.08,"91dcb2":-.16,"67bb96":-.34,"225a43":-.65,"497f5f":-.52,"659b7c":-.35,"689579":-.35,"6eae87":-.28,"3f8b63":-.48,"609d78":-.35,"74c99a":-.22,"e2ffea":.65,"eafff2":.8,"eaffed":.8,"f8fff9":.95,"fbfffc":.97,"eafff1":.8};
function setColor(hex) {
    if (typeof hex !== "string" || !/^#[0-9a-f]{6}$/i.test(hex)) return false;
    const rgb = [1,3,5].map(i => parseInt(hex.slice(i,i+2),16));
    const root = document.documentElement.style;
    root.setProperty("--accent", hex);
    for (const [key,t] of Object.entries(pigment)) {
        const target = t < 0 ? 0 : 255;
        const mixed = rgb.map(v => Math.round(v+(target-v)*Math.abs(t)));
        root.setProperty("--pigment-"+key, `rgb(${mixed.join(",")})`);
    }
    return true;
}
// 기존 코드에는 가치별 데이터 필드가 없어 아래 형식은 임시 지원 형식입니다.
function readValues(result) {
    const source = result.percentages ?? result.values ?? result;
    if (!source || typeof source !== "object" || Array.isArray(source)) return null;
    const values = keys.map(k => source[k] ?? (k === "achievement" ? source.creativeAchievement ?? source["creative achievement"] : undefined));
    if (!values.every(v => (typeof v === "number" || (typeof v === "string" && v.trim() !== "")) && Number.isFinite(Number(v)) && Number(v)>=0)) return null;
    const nums = values.map(Number);
    const total = nums.reduce((a,b)=>a+b,0);
    return total > 0 ? nums.map(v=>v/total*100) : nums;
}
function showValues(values) {
    document.querySelectorAll(".value-row").forEach((row,i)=>{
        row.lastElementChild.textContent = values ? `${Number(values[i].toFixed(1))}%` : "—";
    });
    const polygon = document.getElementById("radar-data");
    const svg = polygon.ownerSVGElement;
    svg.querySelectorAll(".data-dot").forEach(el=>el.remove());
    polygon.setAttribute("points", "");
    if (!values) return;
    const max = Math.max(...values) || 1;
    const points = axisOrder.map((index,i)=>{
        const angle = -Math.PI/2 + i*2*Math.PI/7;
        const r = 113*values[index]/max;
        return [190+r*Math.cos(angle),179+r*Math.sin(angle)];
    });
    polygon.setAttribute("points",points.map(p=>p.join(",")).join(" "));
    points.forEach(([x,y])=>{
        const dot = document.createElementNS("http://www.w3.org/2000/svg","circle");
        dot.setAttribute("class","data-dot"); dot.setAttribute("cx",x); dot.setAttribute("cy",y); dot.setAttribute("r",3); dot.setAttribute("fill","#4d7058");
        svg.insertBefore(dot,svg.querySelector("text"));
    });
}
function displayResult(result) {
    const valid = setColor(result.color);
    document.getElementById("color-name").textContent = valid ? (result.colorName || result.color) : "색상 정보 없음";
    document.getElementById("color-code").textContent = valid ? result.color : "";
    const values = readValues(result);
    showValues(values);
    document.querySelector(".status").textContent = values ? "SELECTED VALUE PROFILE GENERATED." : "가치별 데이터가 제공되지 않았습니다.";
}
function displayError(message) {
    setColor("#E5E5E5");
    document.getElementById("color-name").textContent = message;
    document.getElementById("color-code").textContent = "";
    showValues(null);
    document.querySelector(".status").textContent = message;
}
// Firebase에서 결과 불러오기
async function loadResult() {

    displayError("Loading...");

    if (!resultId) {
        displayError("결과 ID가 없습니다.");
        return;
    }

    try {

        const docRef = doc(db, "results", resultId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {

            const result = docSnap.data();

            displayResult(result);

            console.log("결과 불러오기 성공:", result);

        } else {

            displayError("결과를 찾을 수 없습니다.");

        }

    } catch (error) {

        console.error("Firebase 연결 오류:", error);

        displayError("결과를 불러올 수 없습니다.");

    }
}

loadResult();
