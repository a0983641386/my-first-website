// --- 縮放引擎系統 ---
let currentZoom = 1;
function initZoom() {
    if(window.innerWidth < 740) {
        currentZoom = (window.innerWidth - 30) / 720;
        if(currentZoom < 0.4) currentZoom = 0.4;
        applyZoom();
    }
}
function setZoom(delta) {
    currentZoom += delta;
    if(currentZoom > 1.5) currentZoom = 1.5;
    if(currentZoom < 0.3) currentZoom = 0.3;
    applyZoom();
}
function applyZoom() {
    document.getElementById('zoom-val').innerText = Math.round(currentZoom * 100) + '%';
    const boxes = document.querySelectorAll('.capture-box');
    const wrappers = document.querySelectorAll('.box-wrapper');
    boxes.forEach((box, i) => {
        box.style.transform = `scale(${currentZoom})`;
        wrappers[i].style.height = `${480 * currentZoom}px`;
        wrappers[i].style.width = `${720 * currentZoom}px`;
    });
}

// --- 數字字體大小縮放系統 ---
let currentNumZoom = parseFloat(localStorage.getItem('lotteryNumZoom')) || 1;
function setNumZoom(delta) {
    currentNumZoom += delta;
    if(currentNumZoom > 1.8) currentNumZoom = 1.8;
    if(currentNumZoom < 0.5) currentNumZoom = 0.5;
    localStorage.setItem('lotteryNumZoom', currentNumZoom);
    applyNumZoom();
}
function applyNumZoom() {
    document.getElementById('num-zoom-val').innerText = Math.round(currentNumZoom * 100) + '%';
}

function setGlobalDate() {
    const t = new Date();
    document.getElementById('today-date').innerText = `開獎查詢工具 (${t.getMonth()+1}/${t.getDate()})`;
}

// 波色轉換
function getHkBgColor(num) {
    let n = Number(num);
    if (n > 49) n = ((n - 1) % 49) + 1; 
    if([1,2,7,8,12,13,18,19,23,24,29,30,34,35,40,45,46].includes(n)) return 'bg-red';
    if([3,4,9,10,14,15,20,25,26,31,36,37,41,42,47,48].includes(n)) return 'bg-blue';
    return 'bg-green';
}

function getHkTextColor(num) {
    let n = Number(num);
    if (n > 49) n = ((n - 1) % 49) + 1;
    if([1,2,7,8,12,13,18,19,23,24,29,30,34,35,40,45,46].includes(n)) return 'text-red';
    if([3,4,9,10,14,15,20,25,26,31,36,37,41,42,47,48].includes(n)) return 'text-blue';
    return 'text-green';
}

function pad2(n) {
    return String(n).padStart(2, '0');
}

function getWeekdayText(y, m, d) {
    const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    const dt = new Date(Number(y), Number(m) - 1, Number(d));
    return weekdays[dt.getDay()];
}

function normalizeDrawDate(raw) {
    if(!raw) return '最新開獎';
    const text = String(raw).replace(/\s+/g, ' ').trim();
    let match = text.match(/(20\d{2}|19\d{2}|11\d)[年\/-](\d{1,2})[月\/-](\d{1,2})/);
    if (!match) {
        match = text.match(/(20\d{2}|19\d{2}|11\d)[\.](\d{1,2})[\.](\d{1,2})/);
    }
    if (!match) {
        // MM/DD/YYYY
        match = text.match(/(\d{1,2})\/(\d{1,2})\/(20\d{2}|19\d{2})/);
        if (match) {
            const m = pad2(match[1]), d = pad2(match[2]), y = match[3];
            return `${y}年${m}月${d}日(${getWeekdayText(y, m, d)})`;
        }
        return text;
    }
    let y = match[1], m = pad2(match[2]), d = pad2(match[3]);
    let weekdayMatch = text.match(/星期[日一二三四五六]/);
    const weekday = weekdayMatch ? weekdayMatch[0] : getWeekdayText(y, m, d);
    return `${y}年${m}月${d}日(${weekday})`;
}

function getHkBorderColor(num) {
    let n = Number(num);
    if (n > 49) n = ((n - 1) % 49) + 1;
    if([1,2,7,8,12,13,18,19,23,24,29,30,34,35,40,45,46].includes(n)) return 'bd-red';
    if([3,4,9,10,14,15,20,25,26,31,36,37,41,42,47,48].includes(n)) return 'bd-blue';
    return 'bd-green';
}

function translateNlaDate(dateStr) {
    if(!dateStr || dateStr.includes("更新")) return dateStr;
    const m = {"Jan":"01","Feb":"02","Mar":"03","Apr":"04","May":"05","Jun":"06","Jul":"07","Aug":"08","Sep":"09","Oct":"10","Nov":"11","Dec":"12", "January":"01","February":"02","March":"03","April":"04","June":"06","July":"07","August":"08","September":"09","October":"10","November":"11","December":"12"};
    for(let key in m) {
        if(dateStr.includes(key)) {
            let parts = dateStr.replace(/,/g, '').split(' ');
            let y = parts.find(p => p.length === 4);
            let d = parts.find(p => p.length <= 2 && !isNaN(p));
            if(y && d) return `${y}年${m[key]}月${d.padStart(2,'0')}日`;
        }
    }
    return dateStr;
}

function parsePilioDate(doc) {
    let dNode = doc.querySelector('.dynamic-table .date-cell') || doc.querySelector('.date-cell'); 
    if(!dNode) return "最新開獎"; 
    let raw = dNode.innerHTML.split(/<br\s*\/?>/i);
    return raw.length >= 2 ? `20${raw[1].substring(0,2)}年${raw[0].replace('/','月')}日` : dNode.innerText.replace(/\n/g, ' ');
}

// --- 配置對應資料表 ---
const configMap = {
    fantasy5: {
        url: "https://sc888.net/index.php?s=/LotteryFan/index",
        url2: "https://sc888.net/index.php?s=/LotteryFan/index",
        parse: (doc) => {
            const dNode = doc.querySelectorAll('.time-td-pc p')[1];
            const date = dNode ? dNode.textContent.trim() : "最新開獎";
            const f5Nodes = doc.querySelectorAll('#newestBetNumber strong');
            const nums = f5Nodes ? Array.from(f5Nodes).map(n => n.textContent.trim()).slice(0, 5) : [];
            return { date, nums };
        },
        render: (data) => {
            document.getElementById('date-fantasy5').innerText = normalizeDrawDate(data.date);
            if(data.nums.length === 5) {
                document.getElementById('f5-container').innerHTML = `<div class="f5-balls">${data.nums.map(n => `<div class="f5-ball"><span class="f5-ball-num ${getHkTextColor(n)}">${n}</span></div>`).join('')}</div>`;
            }
        }
    },
    nla: {
        url: "https://www.nla5starlottery.com/",
        url2: "https://www.nla5starlottery.com/",
        parse: (doc) => {
            const dNode = doc.querySelector('.draw_date .dr_c');
            let date = dNode ? dNode.textContent.trim() : "最新開獎";
            date = translateNlaDate(date);
            const nlaNodes = doc.querySelectorAll('.j_num span');
            const nums = nlaNodes ? Array.from(nlaNodes).map(n => n.textContent.trim()).slice(0, 5) : [];
            return { date, nums };
        },
        render: (data) => {
            document.getElementById('date-nla').innerText = normalizeDrawDate(data.date);
            if(data.nums.length === 5) {
                document.getElementById('nla-container').innerHTML = `<div class="nla-balls">${data.nums.map(n => `<div class="nla-ball">${n}</div>`).join('')}</div>`;
            }
        }
    },
    lto539: {
        url: "https://sc888.net/index.php?s=/LotteryFtn/index", 
        url2: "https://lotto2.arclink.com.tw/539/", 
        parse: (doc, route) => {
            if (route === 1) {
                const dNode = doc.querySelectorAll('.time-td-pc p')[1];
                const date = dNode ? dNode.textContent.trim() : "最新開獎";
                const balls = doc.querySelectorAll('#newestBetNumber strong');
                const nums = balls ? Array.from(balls).map(n => n.textContent.trim()).slice(0, 5) : [];
                return { date, nums };
            } else {
                let text = doc.body.textContent || doc.body.innerText;
                let dateMatch = text.match(/(11\d|202\d)[年\-\/]\d{1,2}[月\-\/]\d{1,2}/) || text.match(/第\s*(\d{6})\s*期/);
                let date = "最新開獎";
                if (dateMatch) date = dateMatch[0].replace(/[\-]/g, '/');
                
                let nums = [];
                let match = text.match(/\b(0[1-9]|[1-3][0-9])\s+(0[1-9]|[1-3][0-9])\s+(0[1-9]|[1-3][0-9])\s+(0[1-9]|[1-3][0-9])\s+(0[1-9]|[1-3][0-9])\b/);
                if (match) {
                    nums = match.slice(1, 6);
                }
                return { date, nums: nums.map(n => n.padStart(2, '0')) };
            }
        },
        render: (data) => {
            document.getElementById('date-lto539').innerText = normalizeDrawDate(data.date);
            if(data.nums.length >= 5) {
                let orig = data.nums.slice(0,5); 
                let sorted = [...orig].sort((a,b) => Number(a)-Number(b)); 
                document.getElementById('lto539-container').innerHTML = `
                    <div class="sq-balls-wrapper">
                        <div class="sq-row">${sorted.map(n => `<div class="sq-ball ${getHkTextColor(n)}">${n}</div>`).join('')}</div>
                    </div>
                    <div class="cir-balls-wrapper">
                        ${orig.map(n => `<div class="cir-ball ${getHkBgColor(n)}">${n}</div>`).join('')}
                    </div>
                `;
            }
        }
    },
    lotto: {
        // 因原始資料在此處中斷，此處保留格式供未來擴充
    }
};

// 網頁載入完成後的初始設定
window.addEventListener('DOMContentLoaded', () => {
    initZoom();
    applyNumZoom();
    setGlobalDate();
});