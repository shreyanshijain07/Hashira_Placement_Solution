// Hashira Placements Assignment Solution
// This solves for the constant term (c) of a polynomial using Lagrange interpolation

/**
 * Convert a number from any base to decimal (base 10)
 * @param {string} value - The value in the given base
 * @param {string} base - The base of the number system
 * @returns {bigint} - The decimal value as BigInt
 */
function convertToDecimal(value, base) {
    const baseNum = parseInt(base);
    let result = 0n;
    
    for (let i = 0; i < value.length; i++) {
        const digit = value[i];
        let digitValue;
        
        // Handle alphanumeric digits (for bases > 10)
        if (digit >= '0' && digit <= '9') {
            digitValue = parseInt(digit);
        } else {
            // For letters: a=10, b=11, c=12, etc.
            digitValue = digit.toLowerCase().charCodeAt(0) - 'a'.charCodeAt(0) + 10;
        }
        
        result = result * BigInt(baseNum) + BigInt(digitValue);
    }
    
    return result;
}

/**
 * ALTERNATIVE: Gaussian Elimination approach (for comparison)
 * NOTE: This only works well with smaller numbers due to floating point precision
 */
function gaussianEliminationApproach(data) {
    const k = data.keys.k;
    
    // Extract (x, y) pairs
    let points = [];
    for (const key in data) {
        if (key === "keys") continue;
        const obj = data[key];
        const base = parseInt(obj.base);
        const val = obj.value;
        const x = parseInt(key);
        const y = parseInt(val, base);
        points.push([x, y]);
    }
    
    // Sort by X and select first k
    points.sort((a, b) => a[0] - b[0]);
    const selected = points.slice(0, k);
    
    // Build Vandermonde matrix
    const A = Array.from({ length: k }, () => Array(k).fill(0));
    const Y = Array(k).fill(0);
    
    for (let i = 0; i < k; i++) {
        const x = selected[i][0];
        const y = selected[i][1];
        Y[i] = y;
        for (let j = 0; j < k; j++) {
            A[i][j] = Math.pow(x, j);
        }
    }
    
    // Solve for coefficients using Gaussian elimination
    const coeffs = gaussianElimination(A, Y);
    
    return {
        polynomial: coeffs.map((c, i) => ({ [`a${i}`]: c })), // Fixed template literal
        coefficients: coeffs,
        constant_term: coeffs[0]
    };
}

function gaussianElimination(A, Y) {
    const n = A.length;
    
    // Forward elimination
    for (let i = 0; i < n; i++) {
        let diag = A[i][i];
        for (let j = i; j < n; j++) {
            A[i][j] = A[i][j] / diag;
        }
        Y[i] = Y[i] / diag;
        
        for (let k = i + 1; k < n; k++) {
            let factor = A[k][i];
            for (let j = i; j < n; j++) {
                A[k][j] = A[k][j] - factor * A[i][j];
            }
            Y[k] = Y[k] - factor * Y[i];
        }
    }
    
    // Back substitution
    const coeffs = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
        let sum = 0;
        for (let j = i + 1; j < n; j++) {
            sum += A[i][j] * coeffs[j];
        }
        coeffs[i] = Y[i] - sum;
    }
    
    return coeffs;
}

/**
 * Lagrange interpolation to find f(0) - the constant term
 * @param {Array} points - Array of {x, y} points
 * @returns {bigint} - The constant term (secret)
 */
function lagrangeInterpolation(points) {
    let result = 0n;
    const k = points.length;
    
    for (let i = 0; i < k; i++) {
        let xi = BigInt(points[i].x);
        let yi = points[i].y;
        
        // Calculate the Lagrange basis polynomial at x = 0
        let numerator = 1n;
        let denominator = 1n;
        
        for (let j = 0; j < k; j++) {
            if (i !== j) {
                let xj = BigInt(points[j].x);
                numerator *= (0n - xj);  // (0 - xj)
                denominator *= (xi - xj); // (xi - xj)
            }
        }
        
        // Add this term to the result
        result += yi * numerator / denominator;
    }
    
    return result;
}

/**
 * Main function to process the JSON input and find the secret
 * @param {Object} input - The JSON input object
 * @returns {Object} - Contains the secret and processing details
 */
function findSecret(input) {
    const n = input.keys.n; // Total number of roots provided
    const k = input.keys.k; // Minimum roots required
    
    console.log(`Total roots (n): ${n}`);
    console.log(`Minimum roots required (k): ${k}`);
    console.log(`Polynomial degree (m): ${k - 1}\n`);
    
    // Parse all the points
    const points = [];
    
    for (let key in input) {
        if (key !== 'keys') {
            const x = parseInt(key);
            const base = input[key].base;
            const value = input[key].value;
            
            // Convert y value from given base to decimal
            const y = convertToDecimal(value, base);
            
            points.push({ x, y });
            console.log(`Point ${x}: base ${base}, value "${value}" → decimal ${y}`);
        }
    }
    
    // We only need k points for interpolation
    // Use the first k points
    const selectedPoints = points.slice(0, k);
    
    console.log(`\nUsing ${k} points for interpolation:`);
    selectedPoints.forEach(p => console.log(`  (${p.x}, ${p.y})`));
    
    // Find the constant term using Lagrange interpolation
    const secret = lagrangeInterpolation(selectedPoints);
    
    return {
        secret: secret.toString(),
        points: selectedPoints,
        totalPoints: n,
        usedPoints: k
    };
}

// Test Case 1
const testCase1 = {
    "keys": {
        "n": 4,
        "k": 3
    },
    "1": {
        "base": "10",
        "value": "4"
    },
    "2": {
        "base": "2",
        "value": "111"
    },
    "3": {
        "base": "10",
        "value": "12"
    },
    "6": {
        "base": "4",
        "value": "213"
    }
};

// Test Case 2
const testCase2 = {
    "keys": {
        "n": 10,
        "k": 7
    },
    "1": {
        "base": "6",
        "value": "13444211440455345511"
    },
    "2": {
        "base": "15",
        "value": "aed7015a346d635"
    },
    "3": {
        "base": "15",
        "value": "6aeeb69631c227c"
    },
    "4": {
        "base": "16",
        "value": "e1b5e05623d881f"
    },
    "5": {
        "base": "8",
        "value": "316034514573652620673"
    },
    "6": {
        "base": "3",
        "value": "2122212201122002221120200210011020220200"
    },
    "7": {
        "base": "3",
        "value": "20120221122211000100210021102001201112121"
    },
    "8": {
        "base": "6",
        "value": "20220554335330240002224253"
    },
    "9": {
        "base": "12",
        "value": "45153788322a1255483"
    },
    "10": {
        "base": "7",
        "value": "1101613130313526312514143"
    }
};

// Run Test Case 1
console.log('='.repeat(70));
console.log('TEST CASE 1 - Lagrange Method (Recommended)');
console.log('='.repeat(70));
const result1 = findSecret(testCase1);
console.log(`\n${'='.repeat(70)}`);
console.log(`SECRET (Constant term c): ${result1.secret}`);
console.log('='.repeat(70));

console.log('\n');

// Test Gaussian method on Test Case 1 (for comparison)
console.log('='.repeat(70));
console.log('TEST CASE 1 - Gaussian Elimination Method');
console.log('='.repeat(70));
const result1Gauss = gaussianEliminationApproach(testCase1);
console.log(JSON.stringify(result1Gauss, null, 2));
console.log('='.repeat(70));

console.log('\n\n');

// Run Test Case 2
console.log('='.repeat(70));
console.log('TEST CASE 2 - Lagrange Method (Recommended)');
console.log('='.repeat(70));
const result2 = findSecret(testCase2);
console.log(`\n${'='.repeat(70)}`);
console.log(`SECRET (Constant term c): ${result2.secret}`);
console.log('='.repeat(70));

console.log('\n');
console.log('NOTE: Gaussian elimination method will fail on Test Case 2');
console.log('due to precision loss with large numbers. Use Lagrange method!');