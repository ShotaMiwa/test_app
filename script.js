// 電卓の状態を管理
let currentInput = '0';
let previousInput = '';
let operator = null;
let calculationHistory = [];

// DOM要素の取得
const resultElement = document.getElementById('result');
const historyElement = document.getElementById('history');
const historyListElement = document.getElementById('history-list');

// 初期化
function initCalculator() {
    updateDisplay();
    loadHistoryFromStorage();
}

// 数字を追加
function appendNumber(number) {
    if (currentInput === '0' || currentInput === 'エラー') {
        currentInput = number;
    } else {
        currentInput += number;
    }
    updateDisplay();
}

// 小数点を追加
function appendDecimal() {
    if (currentInput === 'エラー') {
        currentInput = '0.';
    } else if (!currentInput.includes('.')) {
        currentInput += '.';
    }
    updateDisplay();
}

// 演算子を追加
function appendOperator(op) {
    if (currentInput === 'エラー') return;
    
    if (operator !== null && previousInput !== '') {
        calculate();
    }
    
    operator = op;
    previousInput = currentInput;
    currentInput = '';
    
    // 表示用の演算子に変換
    let displayOperator = op;
    if (op === '*') displayOperator = '×';
    if (op === '/') displayOperator = '÷';
    
    historyElement.textContent = `${previousInput} ${displayOperator}`;
    resultElement.value = '';
}

// 計算を実行
function calculate() {
    if (operator === null || previousInput === '' || currentInput === '') return;
    
    let prev = parseFloat(previousInput);
    let current = parseFloat(currentInput);
    let result;
    
    try {
        switch (operator) {
            case '+':
                result = prev + current;
                break;
            case '-':
                result = prev - current;
                break;
            case '*':
                result = prev * current;
                break;
            case '/':
                if (current === 0) {
                    throw new Error('ゼロで除算できません');
                }
                result = prev / current;
                break;
            default:
                return;
        }
        
        // 小数点以下の桁数を制限
        result = Math.round(result * 100000000) / 100000000;
        
        // 履歴に追加
        let displayOperator = operator;
        if (operator === '*') displayOperator = '×';
        if (operator === '/') displayOperator = '÷';
        
        const calculation = `${previousInput} ${displayOperator} ${currentInput} = ${result}`;
        addToHistory(calculation);
        
        // 状態を更新
        previousInput = result.toString();
        currentInput = result.toString();
        operator = null;
        
        historyElement.textContent = '';
        updateDisplay();
    } catch (error) {
        currentInput = 'エラー';
        operator = null;
        previousInput = '';
        updateDisplay();
        setTimeout(() => {
            clearAll();
        }, 1500);
    }
}

// 最後の文字を削除
function deleteLast() {
    if (currentInput === 'エラー') {
        clearAll();
        return;
    }
    
    if (currentInput.length > 1) {
        currentInput = currentInput.slice(0, -1);
    } else {
        currentInput = '0';
    }
    updateDisplay();
}

// 現在の入力をクリア
function clearEntry() {
    currentInput = '0';
    updateDisplay();
}

// すべてクリア
function clearAll() {
    currentInput = '0';
    previousInput = '';
    operator = null;
    historyElement.textContent = '';
    updateDisplay();
}

// 履歴を追加
function addToHistory(calculation) {
    calculationHistory.unshift(calculation);
    
    // 履歴は最大10件まで
    if (calculationHistory.length > 10) {
        calculationHistory.pop();
    }
    
    updateHistoryDisplay();
    saveHistoryToStorage();
}

// 履歴表示を更新
function updateHistoryDisplay() {
    historyListElement.innerHTML = '';
    
    calculationHistory.forEach(item => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.textContent = item;
        historyListElement.appendChild(historyItem);
    });
}

// 履歴をクリア
function clearHistory() {
    calculationHistory = [];
    updateHistoryDisplay();
    localStorage.removeItem('calculatorHistory');
}

// 履歴をローカルストレージに保存
function saveHistoryToStorage() {
    localStorage.setItem('calculatorHistory', JSON.stringify(calculationHistory));
}

// ローカルストレージから履歴を読み込み
function loadHistoryFromStorage() {
    const savedHistory = localStorage.getItem('calculatorHistory');
    if (savedHistory) {
        calculationHistory = JSON.parse(savedHistory);
        updateHistoryDisplay();
    }
}

// 表示を更新
function updateDisplay() {
    resultElement.value = currentInput;
}

// キーボード入力に対応
document.addEventListener('keydown', function(event) {
    const key = event.key;
    
    // 数字キー
    if (key >= '0' && key <= '9') {
        appendNumber(key);
        event.preventDefault();
    }
    
    // 演算子キー
    else if (key === '+' || key === '-') {
        appendOperator(key);
        event.preventDefault();
    }
    
    // 乗算（*または×）
    else if (key === '*' || key === '×') {
        appendOperator('*');
        event.preventDefault();
    }
    
    // 除算（/または÷）
    else if (key === '/' || key === '÷') {
        appendOperator('/');
        event.preventDefault();
    }
    
    // 小数点
    else if (key === '.') {
        appendDecimal();
        event.preventDefault();
    }
    
    // 等号またはEnterキー
    else if (key === '=' || key === 'Enter') {
        calculate();
        event.preventDefault();
    }
    
    // バックスペースキー
    else if (key === 'Backspace') {
        deleteLast();
        event.preventDefault();
    }
    
    // Escapeキー（クリア）
    else if (key === 'Escape') {
        clearAll();
        event.preventDefault();
    }
});

// 電卓を初期化
window.onload = initCalculator;