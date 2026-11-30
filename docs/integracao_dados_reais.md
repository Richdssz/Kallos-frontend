# Integração com dados reais

Esta branch usa as rotas do backend para o Painel geral (`/api/painel/indicadores`, `/api/painel/sessoes-hoje` e `/api/painel/ritmo-mes`). É necessário executar o backend na branch `feat/painel-geral-api` ou após sua inclusão na `main`.

| Área | Situação nesta branch |
| --- | --- |
| Login real | Supabase Auth e `/api/usuarios/me` definem o perfil exibido. |
| Painel geral | Dados vindos das três rotas do backend; sem números simulados. |
| Pacientes e Agenda | Chamam a API quando `NEXT_PUBLIC_USAR_MOCK` não está ativado. |
| Prontuário e evoluções | Leitura e gravação pela API; erros não são substituídos por registros clínicos locais. |
| Configurações | **Pendente**: `NEXT_PUBLIC_CONFIGURACOES_MOCKS=true` no ambiente local. O backend atual não oferece `/api/psicologos/{id}`, `/api/consultorio` e `/api/consultorio/logo`. Esse módulo pertence a outra parte do projeto e não foi alterado no backend. |

O teste completo por login real ainda depende de uma conta ativa de psicólogo no Supabase e do backend em execução. Os mocks opcionais de login, pacientes e agenda permanecem disponíveis apenas quando suas variáveis de ambiente são ativadas; no ambiente local atual, esses modos estão desligados.