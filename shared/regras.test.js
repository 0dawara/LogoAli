import test from "node:test";
import assert from "node:assert/strict";
import {
  limparPerfil, limparPrestador, nomePublico, telefoneValido, validarPerfil, validarPrestador, validarServico
} from "./regras.js";

const prestadorOk = {
  nome_completo: "Raimundo Nonato",
  nome_comercial: "",
  cidade: "Fortaleza",
  bairro_base: "Cocó",
  whatsapp: "85999990001",
  mostrar_email: false
};

const servicoOk = {
  titulo: "Conserto de ar-condicionado",
  categoria_id: "refrigeracao",
  descricao: "Instalação e conserto de ar-condicionado split.",
  regiao_atendimento: "Cocó, Aldeota"
};

test("telefoneValido", () => {
  assert.equal(telefoneValido("(85) 9 9999-9999"), true);
  assert.equal(telefoneValido("85899999999"), false); // sem o 9
  assert.equal(telefoneValido("05999999999"), false); // DDD com 0
  assert.equal(telefoneValido("8599999999"), false); // 10 dígitos
});

test("validarPrestador", () => {
  assert.ok("nome_completo" in validarPrestador({ ...prestadorOk, nome_completo: "Raimundo" }));
  assert.deepEqual(validarPrestador(prestadorOk), {});
});

test("validarServico: limites da descrição", () => {
  assert.ok("descricao" in validarServico({ ...servicoOk, descricao: "a".repeat(19) }));
  assert.ok("descricao" in validarServico({ ...servicoOk, descricao: "a".repeat(401) }));
  assert.deepEqual(validarServico(servicoOk), {});
});

test("limparPrestador mantém só as chaves conhecidas", () => {
  const r = limparPrestador({ whatsapp: "(85) 9 9999-9999", extra: 1 });
  assert.equal(r.whatsapp, "85999999999");
  assert.equal("extra" in r, false);
});

test("validarPerfil", () => {
  const ok = { nome: "Ana", cidade: "Fortaleza", bairro: "Montese" };
  assert.deepEqual(validarPerfil(limparPerfil(ok)), {});
  assert.ok("nome" in validarPerfil(limparPerfil({ ...ok, nome: " A " })));
  assert.ok("bairro" in validarPerfil(limparPerfil({ ...ok, bairro: "" })));
  assert.equal("extra" in limparPerfil({ ...ok, extra: 1 }), false);
});

test("nomePublico nunca devolve o nome completo", () => {
  assert.equal(nomePublico({ nome_completo: "Raimundo Ferreira", nome_comercial: "" }), "Raimundo");
  assert.equal(nomePublico({ nome_completo: "Francisca Lima", nome_comercial: "Fran Costuras" }), "Fran Costuras");
  assert.equal(nomePublico(null), "");
});
