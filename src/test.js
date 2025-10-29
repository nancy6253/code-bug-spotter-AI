// 1. Unused variable
let unusedValue = 123;

// 2. Undefined function
let result = performCalculation(10, 5);

// 3. Unused function
function helper() {
    console.log("Helping");
}

// 4. Division by zero
let quotient = 100 / 0;

// 5. Variable used before declaration
console.log(total);
let total = 45;

// 6. Typo in variable name
let username = "Alice";
console.log(usernme);

// 7. Re-declared variable
let count = 10;


// 8. Assignment in condition (should be comparison)
if (isReady = true) {
    console.log("Ready!");
}
