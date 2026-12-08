// Each game "scene" is an HTML page
export const SceneManager = {
  loadScene(name) {
    window.location.href = `${name}.html`;
  },
};
