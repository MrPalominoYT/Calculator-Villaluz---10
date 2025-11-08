document.addEventListener('DOMContentLoaded', function() {
    const calculateBtn = document.getElementById('calculate-btn');
    const polynomialInput = document.getElementById('polynomial');
    const divisorInput = document.getElementById('divisor');
    const errorContainer = document.getElementById('error-container');
    const errorMessage = document.getElementById('error-message');
    const resultContainer = document.getElementById('result-container');
    const stepsContainer = document.getElementById('steps-container');
    const finalResult = document.getElementById('final-result');

    calculateBtn.addEventListener('click', calculateRemainder);

    function calculateRemainder() {
        // Reset UI
        errorContainer.classList.add('hidden');
        resultContainer.classList.add('hidden');
        stepsContainer.innerHTML = '';
        
        // Get inputs
        const polynomialStr = polynomialInput.value.trim();
        const divisorStr = divisorInput.value.trim();
        
        // Validate inputs
        if (!polynomialStr) {
            showError('Please enter a polynomial function.');
            return;
        }
        
        if (!divisorStr) {
            showError('Please enter a divisor in the form (x - a).');
            return;
        }
        
        // Parse divisor
        let a;
        try {
            a = parseDivisor(divisorStr);
        } catch (error) {
            showError(error.message);
            return;
        }
        
        // Parse polynomial
        let terms;
        try {
            terms = parsePolynomial(polynomialStr);
        } catch (error) {
            showError(error.message);
            return;
        }
        
        // Calculate f(a)
        const result = evaluatePolynomial(terms, a);
        
        // Display steps
        showSteps(polynomialStr, divisorStr, a, terms, result);
        
        // Show final result
        finalResult.innerHTML = `The remainder is <span class="text-indigo-900">${result}</span>`;
        resultContainer.classList.remove('hidden');
    }
    
    function parseDivisor(divisorStr) {
        // Check if it matches (x - a) or (x + a) pattern
        const divisorPattern = /^\(x\s*([+-])\s*([^)]+)\)$/;
        const match = divisorStr.match(divisorPattern);
        
        if (!match) {
            throw new Error('Divisor must be in the form (x - a) or (x + a).');
        }
        
        const operator = match[1];
        const valueStr = match[2].trim();
        
        let a;
        try {
            a = eval(valueStr); // Safe in this context as we've already validated the pattern
        } catch (e) {
            throw new Error('Invalid value in divisor. Must be a number.');
        }
        
        if (isNaN(a)) {
            throw new Error('Invalid value in divisor. Must be a number.');
        }
        
        // Adjust sign based on operator
        if (operator === '-') {
            return a;
        } else {
            return -a;
        }
    }
    
    function parsePolynomial(polyStr) {
        // Remove all whitespace
        const normalizedStr = polyStr.replace(/\s+/g, '');
        
        // Split into terms
        const terms = normalizedStr.split(/(?=[+-])/);
        
        // Parse each term into coefficient and exponent
        const parsedTerms = [];
        const termPattern = /^([+-]?)(\d*)(x?)(?:\^?(\d*))?$/;
        
        for (let termStr of terms) {
            if (termStr === '') continue;
            
            const match = termStr.match(termPattern);
            if (!match) {
                throw new Error(`Invalid term: ${termStr}`);
            }
            
            const sign = match[1] === '-' ? -1 : 1;
            const coeffStr = match[2];
            const hasX = match[3] === 'x';
            const expStr = match[4];
            
            let coefficient, exponent;
            
            // Parse coefficient
            if (coeffStr === '') {
                if (hasX) {
                    coefficient = 1 * sign;
                } else {
                    // This handles cases like "+5" (constant term)
                    coefficient = 1 * sign;
                }
            } else {
                coefficient = parseFloat(coeffStr) * sign;
            }
            
            // Parse exponent
            if (!hasX) {
                exponent = 0;
            } else if (expStr === '') {
                exponent = 1;
            } else {
                exponent = parseInt(expStr);
            }
            
            parsedTerms.push({ coefficient, exponent });
        }
        
        return parsedTerms;
    }
    
    function evaluatePolynomial(terms, a) {
        let result = 0;
        
        for (const term of terms) {
            const value = term.coefficient * Math.pow(a, term.exponent);
            result += value;
        }
        
        // Round to 10 decimal places to avoid floating point precision issues
        return Math.round(result * 1e10) / 1e10;
    }
    function showSteps(polynomialStr, divisorStr, a, terms, result) {
        // Update division boxes
        document.getElementById('numerator-box').innerHTML = polynomialStr;
        document.getElementById('denominator-box').innerHTML = divisorStr;
        
        // Step 1: Show original polynomial and divisor
addStep('1. Given', `
            <p>Polynomial: <span class="font-mono">f(x) = ${polynomialStr}</span></p>
            <p>Divisor: <span class="font-mono">${divisorStr}</span></p>
        `);
        
        // Step 2: Find value of a from divisor
        addStep('2. Find "a" from divisor', `
            <p>From the divisor <span class="font-mono">${divisorStr}</span>, we find:</p>
            <p class="font-mono">a = ${a}</p>
        `);
        
        // Step 3: Substitute x = a into the polynomial
        let substitutionHTML = '<p>Substitute x = a into f(x):</p><div class="mt-2 font-mono">';
        substitutionHTML += `f(${a}) = `;
        
        const termStrings = [];
        for (const term of terms) {
            let termStr = '';
            if (term.coefficient >= 0) termStr += '+ ';
            else termStr += '- ';
            
            const absCoeff = Math.abs(term.coefficient);
            if (absCoeff !== 1 || term.exponent === 0) {
                termStr += absCoeff;
            }
            
            if (term.exponent > 0) {
                termStr += 'x';
                if (term.exponent > 1) {
                    termStr += `<sup>${term.exponent}</sup>`;
                }
            }
            
            termStrings.push(termStr);
        }
        
        substitutionHTML += termStrings.join(' ') + '</div>';
        
        addStep('3. Substitute x = a', substitutionHTML);
        
        // Step 4: Show calculation steps
        let calculationHTML = '<p>Calculate each term:</p><table class="w-full mt-2 border-collapse">';
        calculationHTML += `
            <thead>
                <tr class="bg-gray-100">
                    <th class="p-2 text-left border">Term</th>
                    <th class="p-2 text-left border">Calculation</th>
                    <th class="p-2 text-left border">Value</th>
                </tr>
            </thead>
            <tbody>`;
        
        let total = 0;
        for (const term of terms) {
            const value = term.coefficient * Math.pow(a, term.exponent);
            total += value;
            
            calculationHTML += `
                <tr class="border-b">
                    <td class="p-2 border">${formatTerm(term)}</td>
                    <td class="p-2 border font-mono">${term.coefficient} × (${a})<sup>${term.exponent}</sup></td>
                    <td class="p-2 border font-mono">${value}</td>
                </tr>`;
        }
        
        calculationHTML += `
                <tr class="bg-gray-50 font-semibold">
                    <td class="p-2 border" colspan="2">Total</td>
                    <td class="p-2 border font-mono">${total}</td>
                </tr>
            </tbody>
        </table>`;
        
        addStep('4. Calculate each term', calculationHTML);
        
        // Step 5: Show final result
        addStep('5. Final remainder', `
            <p>According to the Remainder Theorem, the remainder when f(x) is divided by ${divisorStr} is equal to f(${a}).</p>
            <p class="mt-2 font-medium">Therefore, the remainder is <span class="font-mono font-bold">${result}</span>.</p>
        `);
    }
    
    function formatTerm(term) {
        let termStr = '';
        if (term.coefficient < 0) termStr += '-';
        else termStr += '+';
        
        const absCoeff = Math.abs(term.coefficient);
        if (absCoeff !== 1 || term.exponent === 0) {
            termStr += absCoeff;
        }
        
        if (term.exponent > 0) {
            termStr += 'x';
            if (term.exponent > 1) {
                termStr += `<sup>${term.exponent}</sup>`;
            }
        }
        
        return termStr;
    }
    
    function addStep(title, content) {
        const stepDiv = document.createElement('div');
        stepDiv.className = 'step';
        stepDiv.innerHTML = `
            <div class="step-title">${title}</div>
            <div class="step-content">${content}</div>
        `;
        stepsContainer.appendChild(stepDiv);
    }
    
    function showError(message) {
        errorMessage.textContent = message;
        errorContainer.classList.remove('hidden');
    }
});