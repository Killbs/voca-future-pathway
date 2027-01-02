# Seu Futuro — Visão para escolas

## O que existe (jan/2027, só no modo demonstração)
- Conta de escola, escolhida no painel. O menu mostra Minha escola, Carreiras, Simulador e Configurações.
- A escola cria turmas e passa um código de seis caracteres. O aluno entra em Configurações, Minha escola, depois de ler e aceitar o que será visto.
- A escola vê, por aluno: nome, se fez o teste e o RIASEC, quantos dias viveu e se começou um plano. Interesses só aparecem somados, com cinco alunos ou mais.
- A escola nunca vê persona, respostas, carreiras nem textos escritos nos casos.
- Menor de idade só entra depois da autorização do responsável. Sair apaga os dados da turma.

Tudo fica em um navegador. Código em `src/features/school/school.ts`; fora da demonstração, a área não aparece (`SCHOOL_AVAILABLE`).

## O que falta para uso real
1. **Backend.** Tabelas `schools`, `school_members`, `classes` e `class_students`, com RLS em todas. O aluno lê e apaga a própria linha; a escola lê só as turmas dela.
2. **Papel de escola concedido por nós**, e não escolhido pelo usuário. Hoje qualquer conta se declara escola, o que só é aceitável na demonstração.
3. **Andamento calculado no servidor.** Hoje o aluno envia o próprio andamento. Os casos vividos precisam sair do navegador para o banco.
4. **Consentimento.** A autorização do responsável precisa citar a escola e o que ela vê. Registrar versão, data e retirada em `consents`. Validar com um advogado.
5. **Registro de acesso** da escola aos dados, em JSON, sem nome de aluno no log.
6. **Retenção:** definir quando a turma expira, por exemplo no fim do ano letivo.

## Decisões em aberto
- O mínimo de cinco alunos para mostrar interesses é uma escolha nossa. Em turma pequena, um interesse raro ainda pode identificar alguém.
- Vale mostrar o andamento por nome, ou só o resumo? Perguntar a duas ou três coordenações antes de construir.
- Preço de R$ 35,90 por aluno/mês: está no site como previsto.
