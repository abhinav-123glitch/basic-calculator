// --- DOM Elements ---
const currentOperandTextElement = document.getElementById('current-operand');
const previousOperandTextElement = document.getElementById('previous-operand');
const memoryIndicatorElement = document.getElementById('memory-indicator');

// --- Calculator State ---
let currentOperand = '0';
let previousOperand = '';
let operation = undefined;
let shouldResetScreen = false;
let memory = 0;

// --- Core Functions ---

/**
 * Clears the display and resets the entire calculator state.
 */
function clearDisplay() {
    currentOperand = '0';
    previousOperand = '';
    operation = undefined;
    shouldResetScreen = false;
    updateDisplay();
}

/**
 * Displays an error message on the screen and resets the calculator's state.
 * @param {string} message - The error message to display.
 */
function displayError(message = "Math Error") {
    currentOperand = message;
    previousOperand = '';
    operation = undefined;
    shouldResetScreen = true;
    updateDisplay();
}

/**
 * Appends a number to the current operand. Clears any error message first.
 * @param {string} number - The number to append.
 */
function appendNumber(number) {
    if (currentOperand.includes('Error') || (shouldResetScreen && operation === undefined)) {
        currentOperand = '';
        shouldResetScreen = false;
    }
    if (currentOperand === '0' && number !== '.') {
        currentOperand = number;
    } else if (number === '.' && currentOperand.includes('.')) {
        return; // Prevent multiple decimal points
    } else {
         if(shouldResetScreen){
            currentOperand = number;
            shouldResetScreen = false;
         } else {
            currentOperand += number;
         }
    }
    updateDisplay();
}

/**
 * Sets the operation to be performed. Calculates previous result if needed.
 * @param {string} selectedOperation - The operator (+, -, *, /).
 */
function appendOperator(selectedOperation) {
    if (currentOperand.includes('Error') || currentOperand === '') return;
    if (previousOperand !== '') {
        calculateResult();
        // If the previous calculation resulted in an error, stop.
        if (currentOperand.includes('Error')) return;
    }
    operation = selectedOperation;
    previousOperand = `${currentOperand} ${operation}`;
    currentOperand = ''; // Ready for next input
    updateDisplay();
}

/**
 * Performs the final calculation and handles any resulting errors.
 */
function calculateResult() {
    let result;
    const prev = parseFloat(previousOperand);
    const current = parseFloat(currentOperand);

    if (isNaN(prev) || isNaN(current)) return;

    switch (operation) {
        case '+': result = prev + current; break;
        case '-': result = prev - current; break;
        case '*': result = prev * current; break;
        case '/': result = prev / current; break; // Will be checked for errors below
        default: return;
    }

    if (!isFinite(result)) {
        displayError("Math Error");
        return;
    }

    currentOperand = result.toString();
    operation = undefined;
    previousOperand = '';
    shouldResetScreen = true;
    updateDisplay();
}

// --- Advanced Feature Functions ---

function calculateSquareRoot() {
    const current = parseFloat(currentOperand);
    if (current < 0) {
        displayError("Math Error");
        return;
    }
    currentOperand = Math.sqrt(current).toString();
    operation = undefined;
    previousOperand = '';
    shouldResetScreen = true;
    updateDisplay();
}

function calculatePercentage() {
    if (currentOperand.includes('Error')) return;
    let result;
    if (previousOperand === '' || operation == null) {
        result = parseFloat(currentOperand) / 100;
    } else {
        const prev = parseFloat(previousOperand);
        result = (prev * parseFloat(currentOperand)) / 100;
    }

    if (!isFinite(result)) {
        displayError("Math Error");
        return;
    }

    currentOperand = result.toString();
    shouldResetScreen = true;
    updateDisplay();
}

function memoryClear() {
    memory = 0;
    updateDisplay();
}

function memoryRecall() {
    currentOperand = memory.toString();
    shouldResetScreen = true;
    updateDisplay();
}

function memoryAdd() {
    if (currentOperand.includes('Error')) return;
    memory += parseFloat(currentOperand) || 0;
    shouldResetScreen = true;
    updateDisplay();
}

function memorySubtract() {
    if (currentOperand.includes('Error')) return;
    memory -= parseFloat(currentOperand) || 0;
    shouldResetScreen = true;
    updateDisplay();
}

// --- Display and Input Handling ---

/**
 * Updates the calculator's display and adds a pulse animation.
 */
function updateDisplay() {
    currentOperandTextElement.innerText = formatNumber(currentOperand);
    if (operation != null) {
        previousOperandTextElement.innerText = `${formatNumber(previousOperand.split(' ')[0])} ${operation}`;
    } else {
        previousOperandTextElement.innerText = '';
    }
    memoryIndicatorElement.innerText = memory !== 0 ? 'M' : '';

    // Add a class to trigger the animation and remove it shortly after
    currentOperandTextElement.classList.add('display-updated');
    setTimeout(() => {
        currentOperandTextElement.classList.remove('display-updated');
    }, 150);
}

function formatNumber(number) {
    const stringNumber = number.toString();
    if (stringNumber.includes('Error')) {
        return stringNumber;
    }
    const [integerDigits, decimalDigits] = stringNumber.split('.');
    let integerDisplay = isNaN(parseFloat(integerDigits)) ? '' : parseFloat(integerDigits).toLocaleString('en', { maximumFractionDigits: 0 });
    
    if (decimalDigits != null) {
        return `${integerDisplay}.${decimalDigits}`;
    } else {
        return integerDisplay;
    }
}

window.addEventListener('keydown', (event) => {
    if (event.key >= 0 && event.key <= 9) appendNumber(event.key);
    if (event.key === '.') appendNumber('.');
    if (event.key === '=' || event.key === 'Enter') calculateResult();
    if (event.key === 'Backspace' || event.key === 'Escape') clearDisplay();
    if (['+', '-', '*', '/'].includes(event.key)) appendOperator(event.key);
    if (event.key === '%') calculatePercentage();
});