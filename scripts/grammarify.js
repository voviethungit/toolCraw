const isBrowser = true;
let canSpellcheck = true;
let spellchecker = null;

if (!isBrowser) {
    spellchecker = require("spellchecker");
} else {
    canSpellcheck = false;
}

function Grammarify() {

    // Private variables
    const preProcessMap = new Grammarify_PreProcess();
    const smsMap = new Grammarify_SMS();
    const disconnectedMap = new Grammarify_Disconnected();
    const numberMap = new Grammarify_Numbers();

    return {
        clean: function (string) {
            if (string.length === 0) {
                return "";
            }


            string = string
                .replace(/[\u2018\u2019]/g, "'")
                .replace(/[\u201C\u201D]/g, '"');

            string = preProcessMap.fixPeriodAndEllipsis(string);
            string = preProcessMap.fixSpaceAfterCharacter(string);

            const words = string.split(" ");
            let newWords = words.filter(w => w.length !== 0);

            newWords = smsMap.fixStretching(newWords);

            newWords = smsMap.fixShorthand(newWords);

            newWords = disconnectedMap.fixSeparated(newWords);

            let endingPunctuation = [];
            for (let i = 0; i < newWords.length; i++) {
                if (newWords[i].indexOf(".") >= 0) {
                    endingPunctuation.push(".");
                } else if (newWords[i].indexOf("!") >= 0) {
                    endingPunctuation.push("!");
                } else if (newWords[i].indexOf("?") >= 0) {
                    endingPunctuation.push("?");
                } else {
                    endingPunctuation.push("");
                }
            }


            const duplicates = ["the", "a", "an", "and", "but", "or", "nor", "for", "so", "yet"];
            let corrections = [];
            let endingPunctuationIndex = false;
            let lastCharacter = "";
            let spcheckThisWord = "";
            let preSpellcheck = "";
            let preSpellcheckEndingPunct = "";
            for (let i = 0; i < newWords.length; i++) {

                if (i > 0 &&
                    newWords[i] === newWords[i - 1].trim().toLowerCase() &&
                    duplicates.indexOf(newWords[i].toLowerCase()) >= 0) {

                    newWords.splice(i, 1);
                    i--;
                    continue;
                }

                preSpellcheck = newWords[i].match(/[\W]+$/g);

                if (preSpellcheck !== null) {
                    spcheckThisWord = newWords[i].replace(/[\W]+$/g, "");
                } else {
                    spcheckThisWord = newWords[i];
                }
                if (canSpellcheck && spellchecker.isMisspelled(spcheckThisWord)) {
                    corrections = spellchecker.getCorrectionsForMisspelling(spcheckThisWord);

                    if (corrections.length > 0) {
                        newWords[i] = corrections[0];
                        corrections = [];

                        if (preSpellcheck !== null) {
                            newWords[i] = newWords[i] + preSpellcheck[0];
                        }
                    }
                }

                if (i > 0) {
                    endingPunctuationIndex = endingPunctuation[i - 1] !== "";
                }
                if (i === 0 || endingPunctuationIndex) {
                    newWords[i] = newWords[i][0].toUpperCase() + newWords[i].substring(1);
                }

                if (i !== 0) {
                    newWords[i] = " " + newWords[i];
                }
            }

            const lastWord = newWords.length - 1;

            lastCharacter = newWords[lastWord][newWords[lastWord].length - 1];
            if (lastCharacter !== "." &&
                lastCharacter !== "!" &&
                lastCharacter !== "?") {
                newWords[lastWord] = newWords[lastWord] + ".";
            }

            return newWords.join("");
        }
    }
}

function Grammarify_PreProcess() {

    const validCharsToFix = [",", ";", ":", "%"];

    const fixer = function (input, charToFix) {

        let regex = new RegExp("^[ \\" + charToFix + ".]+", "g");
        input = input.replace(regex, "");

        regex = new RegExp("\\b([ \\" + charToFix + "]*\\" + charToFix + "[ \\" + charToFix + "]*)(\\b|$)", "g");
        const badMatches = input.match(regex);
        let badMatchesIndex = 0;
        let tempSearch = "";

        if (badMatches !== null) {
            for (let i = 0; i < badMatches.length; i++) {
                badMatchesIndex = input.indexOf(badMatches[i], badMatchesIndex);

                tempSearch = input.substring(badMatchesIndex);

                if (badMatchesIndex + badMatches[i].length < input.length &&
                    input[badMatchesIndex + badMatches[i].length + 1].match(/\d/) !== null) {
                    tempSearch = tempSearch.replace(badMatches[i], charToFix);
                } else {
                    tempSearch = tempSearch.replace(badMatches[i], (charToFix + " "));
                }

                input = input.substring(0, badMatchesIndex) + tempSearch;

                badMatchesIndex++;
            }
        }

        return input;
    };

    return {
        fixPeriodAndEllipsis: function (input) {

            input = input.replace(/^[ \.]+/g, "");

            const badPeriods = input.match(/\b([ \.]*\.[ \.]*)(\b|$)/g);
            let badPeriodsIndex = 0;
            let tempSearch = "";

            if (badPeriods !== null) {
                for (let i = 0; i < badPeriods.length; i++) {
                    badPeriodsIndex = input.indexOf(badPeriods[i], badPeriodsIndex);

            
                    if (badPeriods[i].split(".").length === 2) {
                        tempSearch = input.substring(badPeriodsIndex);
                        tempSearch = tempSearch.replace(badPeriods[i], ". ");
                        input = input.substring(0, badPeriodsIndex) + tempSearch;

                        badPeriodsIndex++;
                    } else if (badPeriods[i].split(".").length >= 3) {

                        tempSearch = input.substring(badPeriodsIndex);
                        tempSearch = tempSearch.replace(badPeriods[i], "... ");
                        input = input.substring(0, badPeriodsIndex) + tempSearch;

                        badPeriodsIndex++;
                    }
                }
            }

            return input;
        },
        fixSpaceAfterCharacter: function (input) {

      
            for (let i = 0; i < validCharsToFix.length; i++) {
                input = fixer(input, validCharsToFix[i]);
            }

            return input;
        }
    }
}

function Grammarify_SMS() {

    const map = {
        // #s
        "2night": "tonight",
        "2nite": "tonight",

        // A
        "asap": "as soon as possible",
        "asl": "American Sign Language",

        // B
        "bc": "because",
        "bf": "boyfriend",
        "btw": "by the way",

        // C
        "cuz": "because",

        // D

        // E
        "eg": "example",
        "els": "else",

        // F
        "f": "female",
        "ftw": "for the win",
        "fyi": "for your information",

        // G
        "gf": "girlfriend",
        "gotta": "got to",
        "gr8": "great",

        // H
        "hada": "had a",
        "hmu": "hit me up",
        "hr": "hour",
        "hrs": "hours",

        // I
        "idk": "I don't know",
        "im": "I'm",

        // J
        "jude": "Jude", // how to expand this to all proper nouns??

        // K
        "kinda": "kind of",

        // L

        // M
        "m": "male",
        "msg": "message",

        // N
        "nite": "night",
        "na": "N/A",
        "n/a": "N/A",

        // O
        "omg": "oh my gosh",

        // P
        "pls": "please",
        "plz": "please",
        "ppl": "people",

        // Q

        // R

        // S

        // T
        "tbh": "to be honest",
        "tho": "though",
        "thru": "through",
        "tryna": "trying to",

        // U
        "u": "you",

        // V

        // W
        "w": "with",
        "wanna": "want to",
        "whaat": "what", 
        "whaaat": "what", 
        "wk": "week",
        "wks": "weeks",
        "wtf": "what the fuck",
        "wth": "what the heck",
        "wya": "where are you at",

        // X

        // Y
        "yknow": "you know"

        // Z

    };

    const unstretchify = function (word, indicees, pivot) {

        // Base cases;
        // word matches to a shorthand map we have defined
        if (typeof map[word] !== "undefined") {
            return map[word];
        } else if (!spellchecker.isMisspelled(word)) {

            // The word is not misspelled
            return word;
        } else if (indicees.reduce((acc, cur) => {
                return acc + (cur.endIndex - cur.startIndex);
            }, 0) === 0) {

            // Above check could use optimization;
            // exit if we've iterated fully over
            // this particular pivot value
            return "";
        } else {

            // Alter indicees array
            const indiceesArrayIndex = pivot > 0 ? pivot - 1 : indicees.length - 1;

            if (indicees[indiceesArrayIndex].endIndex > indicees[indiceesArrayIndex].startIndex) {
                indicees[indiceesArrayIndex].endIndex = indicees[indiceesArrayIndex].endIndex - 1;

                // Chop off duplicate letter in word,
                // this is how we work to the base case
                word = word.substring(0, indicees[indiceesArrayIndex].startIndex) + word.substring(indicees[indiceesArrayIndex].startIndex + 1);
            } else {

                // Change the pivot
                if (pivot > 0) {
                    pivot = pivot - 1;
                } else {
                    pivot = indicees.length - 1;
                }
            }

            return unstretchify(word, indicees, pivot);
        }
    };

    return {
        fixStretching: function (input) {
            let container = [];

            // Create the data we are transforming
            if (Array.isArray(input)) {
                container = input;
            } else if (typeof input === "string") {
                container = input.split(" ");
            } else {
                return "";
            }

            // Fix the input
            let stretchedIndicees = [];
            let lastMarkedChar = "";
            let tempWord = "";
            for (let i = 0; i < container.length; i++) {

                // Identify stretched characters within the word
                for (let j = 0; j < container[i].length; j++) {

                    if (j > 0) {

                        // Save information about stretched letters
                        // ie. "preettyyyy"
                        if (container[i][j] === container[i][j - 1]) {

                            if (lastMarkedChar === "") {
                                stretchedIndicees.push({
                                    "startIndex": j - 1,
                                    "endIndex": j
                                });
                                lastMarkedChar = container[i][j];
                            } else {
                                stretchedIndicees[stretchedIndicees.length - 1]["endIndex"] = j;
                            }
                        } else {
                            lastMarkedChar = "";
                        }
                    }
                }


                // Only fix word if it isn't shorthand and
                // it is incorrect
                if (canSpellcheck &&
                    stretchedIndicees.length > 0 &&
                    typeof container[i] !== "undefined" &&
                    spellchecker.isMisspelled(container[i])) {

                    let fixed = "";
                    let staticIndicees = JSON.parse(JSON.stringify(stretchedIndicees)); // Deep copy array

                    for (let pivot = 0; pivot < staticIndicees.length; pivot++) {
                        fixed = unstretchify(container[i], staticIndicees, pivot);

                        if (fixed !== "") {
                            container[i] = fixed;
                            break;
                        }

                        // Reset w/ deep copy
                        staticIndicees = JSON.parse(JSON.stringify(stretchedIndicees));
                    }
                }

                stretchedIndicees = [];
                lastMarkedChar = "";
            }

            return container;
        },
        fixShorthand: function (input) {
            let punctuation = "";
            let container = [];
            let stripped = "";

            // Create the data we are transforming
            if (Array.isArray(input)) {
                container = input;
            } else if (typeof input === "string") {
                container = input.split(" ");
            } else {
                return "";
            }

            // Fix the input
            for (let i = 0; i < container.length; i++) {

                // Save existing punctuation
                stripped = container[i].match(/([a-zA-Z0-9']*)([\?!\.;+]*)$/);
                if (typeof stripped[2] !== "") {
                    punctuation = stripped[2];
                }

                stripped = stripped[1]; // Sets stripped to input that was passed into the .match call
                if (typeof map[stripped] !== "undefined") {
                    container[i] = map[stripped];

                    // Re-add punctuation back in
                    if (punctuation !== "") {
                        container[i] = container[i] + punctuation;
                        punctuation = "";
                    }
                }
            }

            return container;
        }
    }
}

function Grammarify_Disconnected() {

    const list = [
        // A
        "awesome",

        // B

        // C

        // D

        // E
        "everything",

        // F

        // G

        // H
        "herself",
        "himself",

        // I

        // J

        // K

        // L

        // M

        // N
        "nowhere",

        // O

        // P

        // Q

        // R

        // S

        // T
        "today",

        // U

        // V

        // W

        // X

        // Y
        "yourself"

        // Z
    ];

    return {
        fixSeparated: function (input) {
            let container = [];

            // Create the data we are transforming
            if (Array.isArray(input)) {
                container = input;
            } else if (typeof input === "string") {
                container = input.split(" ");
            } else {
                return "";
            }

            // Fix the input
            let listIndex = 0;
            if (container.length > 1) {
                for (let i = 1; i < container.length; i++) {

                    // If we found a match
                    listIndex = list.indexOf((container[i - 1] + container[i]).toLowerCase());
                    if (listIndex >= 0) {
                        container[i - 1] = list[listIndex];

                        container.splice(i, 1);
                        i--;
                    }
                }
            }

            return container;
        }
    }
}

function Grammarify_Numbers() {

}