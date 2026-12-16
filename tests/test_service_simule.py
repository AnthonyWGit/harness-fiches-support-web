import json

from assistant.service_simule import ServiceSimule, appel_outil, texte


def fragments(prevue):
    service = ServiceSimule([prevue])
    return list(service.chat.completions.create(model="simule", messages=[], stream=True))


def test_le_texte_arrive_mot_par_mot():
    morceaux = fragments(texte("Ouvre la fiche puis valide."))
    contenus = [f.choices[0].delta.content for f in morceaux if f.choices[0].delta.content]
    assert contenus == ["Ouvre ", "la ", "fiche ", "puis ", "valide."]
    assert morceaux[-1].choices[0].finish_reason == "stop"


def test_les_arguments_d_un_appel_arrivent_en_morceaux():
    morceaux = fragments(appel_outil("lire_fiche", nom="modifier-taux-tva.md"))
    appels = [f.choices[0].delta.tool_calls[0] for f in morceaux if f.choices[0].delta.tool_calls]
    assert appels[0].id == "appel-1" and appels[0].function.name == "lire_fiche"
    assert all(a.id is None and a.index == 0 for a in appels[1:])
    assert len(appels) > 2
    arguments = "".join(a.function.arguments for a in appels)
    assert json.loads(arguments) == {"nom": "modifier-taux-tva.md"}
    assert morceaux[-1].choices[0].finish_reason == "tool_calls"


def test_sans_stream_la_reponse_reste_complete():
    service = ServiceSimule([texte("Bonjour.")])
    reponse = service.chat.completions.create(model="simule", messages=[])
    assert reponse.choices[0].message.content == "Bonjour."
