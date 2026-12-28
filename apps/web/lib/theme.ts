export const THEME_KEY = "theme";

/** Dark is the brand default, so only a saved "light" choice changes anything. */
export const THEME_SCRIPT = `try{if(localStorage.getItem("${THEME_KEY}")==="light")document.documentElement.dataset.theme="light"}catch(e){}`;
