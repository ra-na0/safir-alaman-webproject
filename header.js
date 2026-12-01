function goDashboard() {
    window.location.href = "dashboard.html";
}

function logout() {
    if(window.SafeSession){
        window.SafeSession.logout();
    } else {
        sessionStorage.removeItem("user");
        sessionStorage.removeItem("safesession");
        window.location.href = "login.html";
    }
}

function createUserHeader(container){
    const user = window.SafeSession
        ? window.SafeSession.getValidSession()?.user
        : sessionStorage.getItem("user");

    container.replaceChildren();

    if (!user){
        const loginLink = document.createElement("a");
        loginLink.href = "login.html";
        loginLink.className = "login-btn";
        loginLink.textContent = "تسجيل الدخول";

        const separator = document.createTextNode(" | ");

        const signupLink = document.createElement("a");
        signupLink.href = "signup.html";
        signupLink.className = "signup-btn";
        signupLink.textContent = "إنشاء حساب جديد";

        container.append(loginLink, separator, signupLink);
        return;
    }

    const avatarContainer = document.createElement("div");
    avatarContainer.className = "avatar-container";

    const welcome = document.createElement("span");
    welcome.className = "welcome";
    welcome.textContent = `مرحبا ${user}`;

    const avatar = document.createElement("img");
    avatar.src = "images/avatar.png";
    avatar.className = "avatar";
    avatar.alt = "الصورة الشخصية";
    avatar.tabIndex = 0;
    avatar.addEventListener("click", goDashboard);
    avatar.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            goDashboard();
        }
    });

    const logoutButton = document.createElement("button");
    logoutButton.id = "logoutBtn";
    logoutButton.type = "button";
    logoutButton.textContent = "تسجيل الخروج";
    logoutButton.addEventListener("click", logout);

    avatarContainer.append(welcome, avatar, logoutButton);
    container.appendChild(avatarContainer);
}

document.addEventListener("DOMContentLoaded", () => {
    const publicHeader = document.getElementById("publicHeader");
    const privateHeader = document.getElementById("privateHeader");

    if (publicHeader){
        createUserHeader(publicHeader);
    }

    if (privateHeader){
        createUserHeader(privateHeader);
    }
});