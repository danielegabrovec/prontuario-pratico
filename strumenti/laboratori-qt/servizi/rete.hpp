#pragma once
#include "prodotti.hpp"
#include <QNetworkAccessManager>
#include <functional>
#include <optional>

namespace atlante {
Righe decodifica(const QByteArray& corpo);
using Risposta = std::function<void(std::optional<Righe>, QString)>;
void scarica(QNetworkAccessManager& rete, quint16 porta, Risposta fine);
}
