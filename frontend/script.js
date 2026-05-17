async function loadMessage() {
    const res = await fetch("/api/hello");
    const data = await res.json();
    document.getElementById("output").innerText = data.message;
}