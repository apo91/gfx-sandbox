const ParamsUI_LABEL_COLOR = "floralwhite";
const ParamsUI_GROUP_PADDING = "10px";

let ParamsUI_instanceCounter = 0;
let ParamsUI_paramsContainer = null;

class ParamsUI {
    constructor(options) {
        this.targetObject = options.target;
        this.paramElemByName = {};
        this.paramSpecByName = {};
        if (!ParamsUI_paramsContainer) {
            const container = document.createElement("DIV");
            container.style.display = "flex";
            container.style.flexDirection = "column";
            container.style.position = "fixed";
            container.style.top = "0";
            container.style.right = "0";
            container.style.bottom = "0";
            container.style.background = "rgba(32, 123, 432, 0.5)";
            container.style.overflowY = "auto";
            document.body.insertAdjacentElement("beforeend", container);
            ParamsUI_paramsContainer = container;
        }
        const randomizationGroupContainer = document.createElement("DIV");
        randomizationGroupContainer.style.display = "flex";
        randomizationGroupContainer.style.flexDirection = "column";
        randomizationGroupContainer.style.padding = ParamsUI_GROUP_PADDING;
        const seedLabelElem = document.createElement("LABEL");
        seedLabelElem.setAttribute("for", "seed");
        seedLabelElem.style.color = ParamsUI_LABEL_COLOR;
        seedLabelElem.innerHTML = "Seed:";
        randomizationGroupContainer.insertAdjacentElement("beforeend", seedLabelElem);
        const seedInputElem = document.createElement("INPUT");
        seedInputElem.id = "paramsui" + ParamsUI_instanceCounter + "-seed";
        seedInputElem.value = options.initialSeed;
        seedInputElem.style.marginBottom = "8px";
        randomizationGroupContainer.insertAdjacentElement("beforeend", seedInputElem);
        const seedButtonsContainer = document.createElement("DIV");
        seedButtonsContainer.style.display = "flex";
        seedButtonsContainer.style.flexDirection = "row";
        seedButtonsContainer.style.justifyContent = "space-between";
        const applySeedButton = document.createElement("BUTTON");
        applySeedButton.innerHTML = "Apply";
        applySeedButton.style.width = "48%";
        applySeedButton.addEventListener("click", () => {
            options.onApplySeed(seedInputElem.value);
            this.invalidate();
        });
        seedButtonsContainer.insertAdjacentElement("beforeend", applySeedButton);
        const randomizeSeedButton = document.createElement("BUTTON");
        randomizeSeedButton.innerHTML = "Randomize";
        randomizeSeedButton.style.width = "48%";
        randomizeSeedButton.addEventListener("click", () => {
            const newSeed = Math.floor(Date.now() + Math.random() * 1000000).toString();
            seedInputElem.value = newSeed;
            options.onApplySeed(newSeed);
            this.invalidate();
        });
        seedButtonsContainer.insertAdjacentElement("beforeend", randomizeSeedButton);
        randomizationGroupContainer.insertAdjacentElement("beforeend", seedButtonsContainer);
        ParamsUI_paramsContainer.insertAdjacentElement("beforeend", randomizationGroupContainer);
        for (const paramsGroup of options.params) {
            const groupContainer = document.createElement("DIV");
            groupContainer.style.display = "flex";
            groupContainer.style.flexDirection = "column";
            groupContainer.style.padding = ParamsUI_GROUP_PADDING;
            groupContainer.style.borderTop = "1px solid rgba(255, 255, 255, 0.25)";
            for (const paramName in paramsGroup) {
                const nameWords = Array
                    .from(paramName.matchAll(/[A-Z]?[^A-Z]*/g),
                        m => m[0].toLowerCase().trim())
                    .filter(w => w.length > 0);
                const paramSpec = paramsGroup[paramName];
                this.paramSpecByName[paramName] = paramSpec;
                this.targetObject[paramName] = paramSpec.initial;
                const id = "paramsui" + ParamsUI_instanceCounter + "-" + nameWords.join("-");
                const labelElem = document.createElement("LABEL");
                labelElem.setAttribute("for", id);
                labelElem.style.color = ParamsUI_LABEL_COLOR;
                labelElem.innerHTML = nameWords.map((w, i) =>
                    i > 0 ? w : w[0].toUpperCase() + w.slice(1)
                ).join(" ") + ":";
                groupContainer.insertAdjacentElement("beforeend", labelElem);
                switch (paramSpec.type) {
                    case "number": {
                        const inputElem = document.createElement("INPUT");
                        inputElem.id = id;
                        inputElem.setAttribute("type", "range");
                        inputElem.setAttribute("min", paramSpec.min);
                        inputElem.setAttribute("max", paramSpec.max);
                        inputElem.setAttribute("step", paramSpec.step);
                        inputElem.setAttribute("value", paramSpec.initial);
                        inputElem.style.marginBottom = "8px";
                        inputElem.addEventListener("change", () => {
                            this.targetObject[paramName] = inputElem.value;
                            this.invalidate();
                        });
                        groupContainer.insertAdjacentElement("beforeend", inputElem);
                        this.paramElemByName[paramName] = inputElem;
                        break;
                    }
                    case "variant": {
                        const selectElem = document.createElement("SELECT");
                        selectElem.id = id;
                        selectElem.setAttribute("name", id);
                        for (const option of paramSpec.options) {
                            const optionElem = document.createElement("OPTION");
                            optionElem.setAttribute("value", option);
                            optionElem.innerHTML = option;
                            selectElem.insertAdjacentElement("beforeend", optionElem);
                        }
                        selectElem.setAttribute("value", paramSpec.initial);
                        selectElem.style.marginBottom = "8px";
                        selectElem.addEventListener("change", () => {
                            this.targetObject[paramName] = selectElem.value;
                            this.invalidate();
                        });
                        groupContainer.insertAdjacentElement("beforeend", selectElem);
                        this.paramElemByName[paramName] = selectElem;
                        break;
                    }
                    case "boolean": {
                        const inputElem = document.createElement("INPUT");
                        inputElem.id = id;
                        inputElem.setAttribute("type", "checkbox");
                        inputElem.checked = paramSpec.initial;
                        inputElem.style.marginBottom = "8px";
                        inputElem.addEventListener("change", () => {
                            this.targetObject[paramName] = inputElem.checked;
                            this.invalidate();
                        });
                        groupContainer.insertAdjacentElement("beforeend", inputElem);
                        this.paramElemByName[paramName] = inputElem;
                        break;
                    }
                    case "color": {
                        const inputElem = document.createElement("INPUT");
                        inputElem.id = id;
                        inputElem.setAttribute("data-jscolor", "");
                        inputElem.value = paramSpec.initial;
                        inputElem.style.marginBottom = "8px";
                        inputElem.addEventListener("change", () => {
                            this.targetObject[paramName] = inputElem.value;
                            this.invalidate();
                        });
                        groupContainer.insertAdjacentElement("beforeend", inputElem);
                        this.paramElemByName[paramName] = inputElem;
                        break;
                    }
                }
            }
            ParamsUI_paramsContainer.insertAdjacentElement("beforeend", groupContainer);
        }
        const groupContainer = document.createElement("DIV");
        groupContainer.style.display = "flex";
        groupContainer.style.flexDirection = "column";
        groupContainer.style.padding = ParamsUI_GROUP_PADDING;
        groupContainer.style.borderTop = "1px solid rgba(255, 255, 255, 0.25)";
        const dumpParamsButton = document.createElement("BUTTON");
        dumpParamsButton.innerHTML = "Dump params (JSON)";
        dumpParamsButton.addEventListener("click", () => {
            console.log(JSON.stringify(options.target, null, 4));
        });
        groupContainer.insertAdjacentElement("beforeend", dumpParamsButton);
        ParamsUI_paramsContainer.insertAdjacentElement("beforeend", groupContainer);
        ParamsUI_instanceCounter++;
        options.onApplySeed(options.initialSeed);
        this.invalidate();
    }
    invalidate() {
        for (const paramName in this.targetObject) {
            const paramSpec = this.paramSpecByName[paramName];
            const paramElem = this.paramElemByName[paramName];
            if (!paramElem)
                continue;
            const paramValue = this.targetObject[paramName];
            switch (paramSpec.type) {
                case "number":
                case "variant": {
                    paramElem.value = paramValue;
                    break;
                }
                case "boolean": {
                    paramElem.checked = paramValue;
                    break;
                }
            }
            const predicate = paramSpec.predicate;
            const displayStyle = (!predicate || predicate(this.targetObject)) ? "initial" : "none";
            paramElem.style.display = displayStyle;
            paramElem.previousSibling.style.display = displayStyle;
        }
    }
}
