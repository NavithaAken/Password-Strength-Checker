const commonPasswords = [
    "password",
    "123456",
    "12345678",
    "123456789",
    "qwerty",
    "abc123",
    "welcome",
    "admin",
    "letmein",
    "password123"
];

const passwordInput = document.getElementById("password");

passwordInput.addEventListener("input", analyzePassword);

function analyzePassword() {

    const password = passwordInput.value;

    let score = 100;
    let feedback = [];

    const hasLower = /[a-z]/.test(password);
    const hasUpper = /[A-Z]/.test(password);
    const hasDigit = /\d/.test(password);
    const hasSpecial = /[^\p{L}\p{N}]/u.test(password);

    let varietyCount =
        [hasLower, hasUpper, hasDigit, hasSpecial]
        .filter(Boolean).length;

    if(password.length === 0){
        updateUI(0,"Very Weak",0,0,
        ["Enter a password to begin analysis."]);
        return;
    }

    if(password.length < 8){
        score -= 25;
        feedback.push("Password should contain at least 8 characters.");
    }

    if(password.length >= 12){
        score += 10;
        feedback.push("Good password length.");
    }

    if(commonPasswords.includes(password.toLowerCase())){
        score -= 50;
        feedback.push("This is a very common password.");
    }

    if(!hasLower)
        feedback.push("Add lowercase letters.");

    if(!hasUpper)
        feedback.push("Add uppercase letters.");

    if(!hasDigit)
        feedback.push("Add numbers.");

    if(!hasSpecial)
        feedback.push("Add special characters.");

    score += varietyCount * 5;

    const repeated = password.match(/(.)\1{2,}/g);

    if(repeated){
        score -= repeated.length * 10;
        feedback.push(
            "Repeated character patterns detected."
        );
    }

    if(hasSequentialPattern(password)){
        score -= 15;
        feedback.push(
            "Sequential patterns detected (abc,123,etc.)."
        );
    }

    const entropy = calculateEntropy(password);

    if(entropy < 40){
        score -= 20;
        feedback.push("Low entropy. Easy to crack.");
    }
    else if(entropy > 60){
        score += 10;
        feedback.push("High entropy. Difficult to crack.");
    }

    score = Math.max(0, Math.min(score,100));

    let strength = getStrength(score);

    if(feedback.length === 0){
        feedback.push(
            "Excellent password. No major weaknesses found."
        );
    }

    updateUI(
        score,
        strength,
        entropy.toFixed(1),
        varietyCount,
        feedback
    );
}

function hasSequentialPattern(password){

    const lower = password.toLowerCase();

    const sequences = [
        "abcdefghijklmnopqrstuvwxyz",
        "0123456789"
    ];

    for(const seq of sequences){
        for(let i=0;i<seq.length-2;i++){
            const part = seq.substring(i,i+3);

            if(lower.includes(part)){
                return true;
            }
        }
    }

    return false;
}

function calculateEntropy(password){

    let pool = 0;

    if(/[a-z]/.test(password)) pool += 26;
    if(/[A-Z]/.test(password)) pool += 26;
    if(/\d/.test(password)) pool += 10;
    if(/[^\p{L}\p{N}]/u.test(password)) pool += 33;

    if(pool === 0) return 0;

    return password.length * Math.log2(pool);
}

function getStrength(score){

    if(score >= 90) return "Very Strong";
    if(score >= 75) return "Strong";
    if(score >= 60) return "Moderate";
    if(score >= 40) return "Weak";
    return "Very Weak";
}

function updateUI(
    score,
    strength,
    entropy,
    variety,
    feedback
){

    document.getElementById("score").textContent =
        score + "/100";

    document.getElementById("strength").textContent =
        strength;

    document.getElementById("entropy").textContent =
        entropy + " bits";

    document.getElementById("length").textContent =
        passwordInput.value.length;

    document.getElementById("variety").textContent =
        variety + "/4";

    const meterFill =
        document.getElementById("meterFill");

    meterFill.style.width = score + "%";

    let color = "#ef4444";

    if(score >= 75){
        color = "#22c55e";
    }
    else if(score >= 50){
        color = "#f59e0b";
    }

    meterFill.style.background = color;

    const feedbackList =
        document.getElementById("feedbackList");

    feedbackList.innerHTML = "";

    feedback.forEach(item => {

        const li = document.createElement("li");

        if(score >= 75){
            li.className = "good";
        }
        else if(score >= 50){
            li.className = "warning";
        }
        else{
            li.className = "bad";
        }

        li.textContent = item;

        feedbackList.appendChild(li);
    });
}