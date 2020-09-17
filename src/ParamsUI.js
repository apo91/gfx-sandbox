const ParamsUI_LABEL_COLOR = "floralwhite";
const ParamsUI_GROUP_PADDING = "10px";

const ParamsUI_GRADIENT_DIRECTIONS = [
    [0, 0, 1, 1], [1, 1, 0, 0],
    [0, 0, 1, 0], [1, 0, 0, 0],
    [0, 0, 0, 1], [0, 1, 0, 0],
    [0, 1, 1, 0], [1, 0, 0, 1]
];

const ParamsUI_rollColor = (rng) =>
    "rgba("
    + Math.floor(rng() * 255) + ", "
    + Math.floor(rng() * 255) + ", "
    + Math.floor(rng() * 255) + ", 1)";

let ParamsUI_instanceCounter = 0;
let ParamsUI_paramsContainer = null;

class ParamsUI {
    constructor(options) {
        this.targetObject = options.target;
        this.paramElemsByName = {};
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
            this.randomizeParams(seedInputElem.value);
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
            this.randomizeParams(newSeed);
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
                        this.paramElemsByName[paramName] = {
                            numberInput: inputElem
                        };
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
                        this.paramElemsByName[paramName] = {
                            variantSelect: selectElem
                        };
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
                        this.paramElemsByName[paramName] = {
                            booleanCheckbox: inputElem
                        };
                        break;
                    }
                    case "color": {
                        const colorTypeSelectElem = document.createElement("SELECT");
                        for (const option of ["COLOR", "GRADIENT"]) {
                            const optionElem = document.createElement("OPTION");
                            optionElem.setAttribute("value", option);
                            optionElem.innerHTML = option;
                            colorTypeSelectElem.insertAdjacentElement("beforeend", optionElem);
                        }
                        colorTypeSelectElem.setAttribute("value", "COLOR");
                        colorTypeSelectElem.style.marginBottom = "8px";
                        groupContainer.insertAdjacentElement("beforeend", colorTypeSelectElem);
                        const colorInputElem = document.createElement("INPUT");
                        colorInputElem.id = id + "-jscolor";
                        colorInputElem.value = paramSpec.initial;
                        colorInputElem.style.marginBottom = "8px";
                        colorInputElem.style.display = colorTypeSelectElem.value === "COLOR" ? "initial" : "none";
                        colorInputElem.addEventListener("change", () => {
                            this.targetObject[paramName] = colorInputElem.value;
                            this.invalidate();
                        });
                        const jsc = new JSColor(colorInputElem);
                        groupContainer.insertAdjacentElement("beforeend", colorInputElem);
                        const gradientDirectionInputElem = document.createElement("INPUT");
                        const gradientPickerElem = document.createElement("DIV");
                        const gp = new Grapick({ el: gradientPickerElem });
                        const handleGradientPropertyChange = () => {
                            this.targetObject[paramName] = {
                                direction: gradientDirectionInputElem.value.split(" ").map(s => +s.trim()),
                                colorStops: gp.getHandlers().map(h => [h.getPosition() / 100, h.getColor()]),
                            };
                        }
                        gradientDirectionInputElem.id = id + "-direction";
                        gradientDirectionInputElem.value = "0 0 1 0";
                        gradientDirectionInputElem.style.marginBottom = "8px";
                        gradientDirectionInputElem.style.display = colorTypeSelectElem.value === "COLOR" ? "none" : "initial";
                        gradientDirectionInputElem.addEventListener("change", handleGradientPropertyChange);
                        groupContainer.insertAdjacentElement("beforeend", gradientDirectionInputElem);
                        gradientPickerElem.id = id + "-gp";
                        gradientPickerElem.style.display = colorTypeSelectElem.value === "GRADIENT" ? "initial" : "none";
                        gradientPickerElem.style.marginBottom = "8px";
                        gp.on("change", handleGradientPropertyChange);
                        groupContainer.insertAdjacentElement("beforeend", gradientPickerElem);
                        colorTypeSelectElem.addEventListener("change", () => {
                            switch (colorTypeSelectElem.value) {
                                case "COLOR": {
                                    colorInputElem.style.display = "initial";
                                    gradientDirectionInputElem.style.display = "none";
                                    gradientPickerElem.style.display = "none";
                                    colorInputElem.dispatchEvent(new Event("change"));
                                    break;
                                }
                                case "GRADIENT": {
                                    colorInputElem.style.display = "none";
                                    gradientDirectionInputElem.style.display = "initial";
                                    gradientPickerElem.style.display = "initial";
                                    handleGradientPropertyChange();
                                    break;
                                }
                            }
                        });
                        this.paramElemsByName[paramName] = {
                            colorTypeSelect: colorTypeSelectElem,
                            colorInput: colorInputElem,
                            jscolor: jsc,
                            gradientDirectionInput: gradientDirectionInputElem,
                            gradientColorStopsPicker: gradientPickerElem,
                            grapick: gp,
                        };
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
    randomizeParams(seed) {
        const rng = new Math.seedrandom(seed);
        for (const paramName in this.paramSpecByName) {
            const paramSpec = this.paramSpecByName[paramName];
            if (paramSpec.randomize === false)
                continue;
            switch (paramSpec.type) {
                case "number": {
                    this.targetObject[paramName] = paramSpec.min +
                        paramSpec.step * Math.floor(rng() * (paramSpec.max - paramSpec.min) / paramSpec.step);
                    break;
                }
                case "variant": {
                    this.targetObject[paramName] =
                        paramSpec.options[Math.floor(rng() * paramSpec.options.length)];
                    break;
                }
                case "boolean": {
                    this.targetObject[paramName] = rng() > 0.5;
                    break;
                }
                case "color": {
                    if (rng() > 0.5) {
                        this.targetObject[paramName] = ParamsUI_rollColor(rng);
                    } else {
                        const colorStopsCount = 2 + Math.floor(rng() * 3);
                        const colorStopsInterval = 1 / colorStopsCount;
                        this.targetObject[paramName] = {
                            direction: ParamsUI_GRADIENT_DIRECTIONS[
                                Math.floor(rng() * ParamsUI_GRADIENT_DIRECTIONS.length)
                            ],
                            colorStops: Array.from(
                                { length: colorStopsCount },
                                (_, i) => [colorStopsInterval * i, ParamsUI_rollColor(rng)]
                            ),
                        };
                    }
                    break;
                }
            }
        }
    }
    invalidate() {
        for (const paramName in this.targetObject) {
            const paramSpec = this.paramSpecByName[paramName];
            const paramElems = this.paramElemsByName[paramName];
            if (!paramElems)
                continue;
            const paramValue = this.targetObject[paramName];
            const predicate = paramSpec.predicate;
            const displayStyle = (!predicate || predicate(this.targetObject)) ? "initial" : "none";
            switch (paramSpec.type) {
                case "number": {
                    paramElems.numberInput.value = paramValue;
                    paramElems.numberInput.style.display = displayStyle;
                    paramElems.numberInput.previousSibling.style.display = displayStyle;
                    break;
                }
                case "variant": {
                    paramElems.variantSelect.value = paramValue;
                    paramElems.variantSelect.style.display = displayStyle;
                    paramElems.variantSelect.previousSibling.style.display = displayStyle;
                    break;
                }
                case "boolean": {
                    paramElems.booleanCheckbox.checked = paramValue;
                    paramElems.booleanCheckbox.style.display = displayStyle;
                    paramElems.booleanCheckbox.previousSibling.style.display = displayStyle;
                    break;
                }
                case "color": {
                    switch (typeof paramValue) {
                        case "string": {
                            paramElems.jscolor.fromString(paramValue);
                            paramElems.colorTypeSelect.value = "COLOR";
                            paramElems.colorInput.style.display = "initial";
                            paramElems.gradientDirectionInput.style.display = "none";
                            paramElems.gradientColorStopsPicker.style.display = "none";
                            break;
                        }
                        case "object": {
                            paramElems.grapick.clear();
                            for (const colorStop of paramValue.colorStops) {
                                paramElems.grapick.addHandler(Math.floor(colorStop[0] * 100), colorStop[1]);
                            }
                            paramElems.colorTypeSelect.value = "GRADIENT";
                            paramElems.colorInput.style.display = "none";
                            paramElems.gradientDirectionInput.style.display = "initial";
                            paramElems.gradientColorStopsPicker.style.display = "initial";
                            break;
                        }
                    }
                    break;
                }
            }
        }
    }
}
