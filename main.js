// Thin launcher: check that the Grayjay server answers, then pair with it and hand the whole
// app window over to the server's own web UI.
(function () {
    var config = window.GRAYJAY_CONFIG || {};
    var serverUrl = (config.serverUrl || "").replace(/\/+$/, "");
    var statusEl = document.getElementById("status");
    var retryEl = document.getElementById("retry");
    var hintEl = document.getElementById("hint");
    var KEY_BACK = 10009;
    var KEY_ENTER = 13;

    function registerMediaKeys() {
        // Registration belongs to the app, so it still applies once the server's page has replaced this one.
        try {
            tizen.tvinputdevice.registerKeyBatch(["MediaPlayPause", "MediaFastForward", "MediaRewind"]);
        } catch (e) {
            console.warn("Media key registration failed", e);
        }
    }

    function exitApp() {
        try {
            tizen.application.getCurrentApplication().exit();
        } catch (e) {
            window.close();
        }
    }

    function show(message, canRetry) {
        statusEl.textContent = message;
        retryEl.hidden = !canRetry;
        hintEl.hidden = !canRetry;
        if (canRetry)
            retryEl.focus();
    }

    function pair() {
        // A top-level form POST keeps the token out of the URL. The server answers by setting its
        // HttpOnly session cookie and then moving to /web/index.html.
        var form = document.createElement("form");
        form.method = "POST";
        form.action = serverUrl + "/pair";
        var input = document.createElement("input");
        input.type = "hidden";
        input.name = "token";
        input.value = config.token;
        form.appendChild(input);
        document.body.appendChild(form);
        form.submit();
    }

    function connect() {
        if (!serverUrl || !config.token) {
            show("No Grayjay server is configured in this build. Rebuild it with server.env filled in.", false);
            hintEl.hidden = false;
            return;
        }

        show("Connecting to " + serverUrl + "…", false);
        var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
        var timer = setTimeout(function () { if (controller) controller.abort(); }, 5000);
        // An opaque no-cors request is enough to learn whether the server answers at all.
        fetch(serverUrl + "/pair", { mode: "no-cors", cache: "no-store", signal: controller ? controller.signal : undefined })
            .then(function () {
                clearTimeout(timer);
                pair();
            })
            .catch(function () {
                clearTimeout(timer);
                show("Can't reach the Grayjay server at " + serverUrl + ".", true);
            });
    }

    document.addEventListener("keydown", function (e) {
        if (e.keyCode === KEY_BACK) {
            e.preventDefault();
            exitApp();
        } else if (e.keyCode === KEY_ENTER && !retryEl.hidden) {
            e.preventDefault();
            connect();
        }
    });
    retryEl.addEventListener("click", connect);

    registerMediaKeys();
    connect();
})();
