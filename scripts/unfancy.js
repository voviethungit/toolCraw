let fancy_font = {}; 

function fancify(text) {

    return text;
}

function textNodesUnder(el) {
    var n, a = [], walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false);
    while (n = walk.nextNode()) a.push(n);
    return a;
}

let nodes = textNodesUnder(document.body);

for (let node of nodes) {
    node.nodeValue = fancify(node.nodeValue);
}
