const retry = document.getElementById("retry");
const go = () => {
  retry.disabled = true;
  retry.textContent = "Connessione…";
  window.cenereDesktop.retry();
};
retry.addEventListener("click", go);
window.addEventListener("online", go);
