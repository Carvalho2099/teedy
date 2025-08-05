<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Descrição

Este projeto é um encurtador de URLs construído com o framework [NestJS](https://github.com/nestjs/nest) em TypeScript.

## Instalação do projeto

```bash
$ npm install
```

## Compilar e executar o projeto

---

## Escalabilidade Horizontal: Pontos de Melhoria e Desafios

Caso o sistema precise escalar horizontalmente (vários containers/VMs rodando a aplicação), considere os seguintes pontos:

### 1. Sessão e Autenticação
- JWT é stateless, então funciona bem em múltiplas instâncias.
- Se usar sessões de usuário (cookies/sessão), será necessário um store compartilhado (ex: Redis).

### 2. Banco de Dados
- O PostgreSQL já suporta múltiplas conexões, mas monitore limites de conexões e use pool.
- Considere usar managed DB ou replicação para alta disponibilidade.

### 3. Cache
- Para cache compartilhado entre instâncias, use Redis ou Memcached.
- Caches locais (na memória) não são compartilhados.

### 4. Métricas, Logs e Rastreamento
- Use ferramentas centralizadas (Prometheus, Grafana, ELK, Datadog, Sentry, etc).
- Exporte logs em formato estruturado (JSON) para facilitar agregação.
- Use rastreamento distribuído (OpenTelemetry, Jaeger, etc) para debugar requests entre instâncias.

### 5. Balanceamento de Carga
- Use um load balancer (Nginx, Traefik, AWS ELB, etc) para distribuir requests.
- Certifique-se de que todas as instâncias estão acessíveis pelo balanceador.

### 6. Uploads e Arquivos Estáticos
- Se for servir arquivos, use storage externo (S3, GCS) para evitar inconsistências.

### 7. Geração de Códigos Únicos (Short URL)
- O método atual pode gerar colisão em alta concorrência. Considere:
  - Usar banco com constraint UNIQUE e tratar erro de colisão.
  - Gerar códigos em batch ou usar algoritmos como ULID/KSUID.

### 8. Deploy
- Use containers (Docker/Kubernetes) para facilitar scaling e deploy.
- Garanta que variáveis de ambiente estejam configuradas em todas as instâncias.

### 9. Rate Limiting
- Para limitar requisições por IP/usuário de forma consistente, use Redis ou outro store compartilhado.

### Maiores Desafios
- Garantir unicidade e atomicidade na geração de short URLs.
- Gerenciar conexões e pool do banco de dados.
- Sincronizar cache e sessões entre instâncias.
- Ter observabilidade centralizada para troubleshooting.
- Manter deploys consistentes (env, migrations, etc).

> **Resumo:**
> Escalar horizontalmente exige atenção à consistência de dados, cache, unicidade de códigos, autenticação stateless, logs/métricas centralizados e deploy automatizado.


```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Rodando os testes

```bash
# testes unitários
$ npm run test

# testes e2e
$ npm run test:e2e

# cobertura de testes
$ npm run test:cov
```

## Deploy

Quando estiver pronto para colocar sua aplicação NestJS em produção, siga as melhores práticas de deploy do framework. Veja a [documentação oficial de deploy](https://docs.nestjs.com/deployment) para mais detalhes.

Se busca uma solução em nuvem, confira o [Mau](https://mau.nestjs.com), plataforma oficial para deploy de aplicações NestJS na AWS. Com o Mau, o deploy é simples e rápido:

```bash
$ npm install -g mau
$ mau deploy
```

Com o Mau, você faz deploy em poucos cliques e pode focar em construir funcionalidades.

## Recursos úteis

- [Documentação oficial do NestJS](https://docs.nestjs.com)
- Suporte e dúvidas: [Canal no Discord](https://discord.gg/G7Qnnhy)
- Cursos e vídeos: [courses.nestjs.com](https://courses.nestjs.com/)
- Deploy facilitado: [NestJS Mau](https://mau.nestjs.com)
- Ferramenta de dev: [NestJS Devtools](https://devtools.nestjs.com)
- Suporte corporativo: [enterprise.nestjs.com](https://enterprise.nestjs.com)
- Novidades: [X/Twitter](https://x.com/nestframework) e [LinkedIn](https://linkedin.com/company/nestjs)
- Vagas e oportunidades: [Jobs board](https://jobs.nestjs.com)

## Suporte

Este é um projeto open source licenciado sob MIT. O crescimento do Nest depende de patrocinadores e da comunidade. Saiba como apoiar: [saiba mais aqui](https://docs.nestjs.com/support).

## Contato

- Autor: [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Site: [https://nestjs.com](https://nestjs.com/)
- Twitter: [@nestframework](https://twitter.com/nestframework)

## Licença

Este projeto está sob licença [MIT](https://github.com/nestjs/nest/blob/master/LICENSE).
