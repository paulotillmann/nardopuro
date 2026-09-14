"""
Extrai a aba "Vendas" da planilha de controle de estoque para JSON bruto.

Uso: python scripts/extract-vendas-planilha.py

Este script NÃO interpreta os dados — ele apenas transcreve as células da
planilha para JSON, preservando o texto original. Toda a normalização
(vendedores, clientes, formas de pagamento, valores) acontece no importador
TypeScript, que é quem conhece o schema do banco.

Saída: scripts/data/vendas-planilha.json
"""

import json
import re
from pathlib import Path

import openpyxl

RAIZ = Path(__file__).resolve().parent.parent
PLANILHA = RAIZ / "import" / "PLANILHA CONTROLE DE ESTOQUE.xlsx"
SAIDA = RAIZ / "scripts" / "data" / "vendas-planilha.json"

# A aba tem cabeçalho nas linhas 1-2 e dados a partir da linha 3.
PRIMEIRA_LINHA_DADOS = 3

COLUNAS = [
    "vendedora",       # A
    "codigoProduto",   # B
    "descricaoProduto",# C
    "cliente",         # D
    "quantidade",      # E
    "formaPagamento",  # F
    "valorPago",       # G
    "valorAPagar",     # H
    "precoUnitario",   # I
    "desconto",        # J
    "custoItem",       # K
    "lucroItem",       # L
    "statusPagamento", # M
]


def texto(valor):
    """Célula como string limpa, ou None quando vazia."""
    if valor is None:
        return None
    s = str(valor).strip()
    return s or None


def numero(valor):
    """Célula como float, ou None quando vazia/não numérica.

    A planilha usa '*' e '#VALUE!' em células de fórmula quebrada.
    """
    if valor is None:
        return None
    if isinstance(valor, (int, float)):
        return float(valor)
    s = str(valor).strip()
    if not s or not re.match(r"^-?[\d.,]+$", s):
        return None
    try:
        return float(s.replace(",", "."))
    except ValueError:
        return None


def main():
    if not PLANILHA.exists():
        raise SystemExit(f"Planilha não encontrada: {PLANILHA}")

    wb = openpyxl.load_workbook(PLANILHA, data_only=True)
    if "Vendas" not in wb.sheetnames:
        raise SystemExit(f"Aba 'Vendas' não existe. Abas: {wb.sheetnames}")
    ws = wb["Vendas"]

    registros = []
    for linha in ws.iter_rows(
        min_row=PRIMEIRA_LINHA_DADOS, max_row=ws.max_row, max_col=len(COLUNAS)
    ):
        valores = [c.value for c in linha]

        # Ignora as linhas de rodapé em branco (a planilha tem ~20 delas).
        # A coluna L (lucro) tem fórmula que devolve 0 mesmo em linha vazia,
        # por isso a checagem olha só as colunas A-H.
        if not any(texto(v) for v in valores[:8]):
            continue

        registro = {"linhaPlanilha": linha[0].row}
        for i, nome in enumerate(COLUNAS):
            bruto = valores[i] if i < len(valores) else None
            if nome in (
                "quantidade",
                "valorPago",
                "valorAPagar",
                "precoUnitario",
                "desconto",
                "custoItem",
                "lucroItem",
            ):
                registro[nome] = numero(bruto)
            else:
                registro[nome] = texto(bruto)
        registros.append(registro)

    SAIDA.parent.mkdir(parents=True, exist_ok=True)
    SAIDA.write_text(
        json.dumps(registros, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(f"{len(registros)} registros extraídos -> {SAIDA.relative_to(RAIZ)}")


if __name__ == "__main__":
    main()
