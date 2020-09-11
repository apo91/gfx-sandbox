const ParamsUI_LABEL_COLOR = "floralwhite";
const ParamsUI_GROUP_PADDING = "10px";

let ParamsUI_instanceCounter = 0;
let ParamsUI_paramsContainer = null;

class ParamsUI {
    constructor(paramsModel, targetObject) {
        this.targetObject = targetObject;
        this.paramElemByName = {};
        this.paramTypeByName = {};
        this.paramPredicateByName = {};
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
        for (const paramsGroup of paramsModel) {
            const groupContainer = document.createElement("DIV");
            groupContainer.style.display = "flex";
            groupContainer.style.flexDirection = "column";
            groupContainer.style.padding = ParamsUI_GROUP_PADDING;
            for (const paramName in paramsGroup) {
                const nameWords = Array
                    .from(paramName.matchAll(/[A-Z]?[^A-Z]*/g),
                        m => m[0].toLowerCase().trim())
                    .filter(w => w.length > 0);
                const paramSpec = paramsGroup[paramName];
                this.paramTypeByName[paramName] = paramSpec.type;
                this.paramPredicateByName[paramName] = paramSpec.predicate;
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
                        inputElem.addEventListener("change", () => {
                            this.targetObject[paramName] = inputElem.checked;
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
        ParamsUI_instanceCounter++;
    }
    invalidate() {
        for (const paramName in this.targetObject) {
            const paramElem = this.paramElemByName[paramName];
            if (!paramElem)
                continue;
            const paramValue = this.targetObject[paramName];
            switch (this.paramTypeByName[paramName]) {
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
            const predicate = this.paramPredicateByName[paramName];
            const displayStyle = (!predicate || predicate(this.targetObject)) ? "initial" : "none";
            paramElem.style.display = displayStyle;
            paramElem.previousSibling.style.display = displayStyle;
        }
    }
}
