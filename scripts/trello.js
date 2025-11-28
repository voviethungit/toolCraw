let { trello_key, trello_token } = config;

async function create_new_card({ list_id, title, link, file }) {
    let url = `https://api.trello.com/1/cards?key=${trello_key}&token=${trello_token}`;

    let payload = {
        name: title,
        desc: link,
        idList: list_id,
        pos: 'top'
    };

    let formData = new FormData();
    for (let key in payload) {
        formData.append(key, payload[key]);
    }
    
    if (file) {
        formData.append('fileSource', file);
    }

    let response = await fetch(url, {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        let error = await response.text();
        throw new Error(error);
    }

    let data = await response.json();
    return data;
}

async function update_card({ card_id, content }) {
}
