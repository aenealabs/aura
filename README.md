# Project Aura

I’m **LaVon Rutledge**. I built Aura to explore how AI agents can help engineers fix security issues in code. I wanted to know what evidence I’d need before approving a patch an agent wrote.

The workflow starts with a written description of a problem in a sample project. Three agents draft, review, and revise a proposed fix. In the default workflow, a person makes the final decision.

> **Deployment status** — On November 25, 2026, I shut down both AWS environments (development and QA). There’s no hosted instance. You can watch the recorded demo or [preview the interface locally](#quick-start) without an AWS account.

[What works](#what-works) · [Still in development](#still-in-development) · [Architecture](#architecture) · [Project status](docs/PROJECT_STATUS.md)

## Platform view

I recorded this walkthrough using the React frontend with sample data and no backend. It shows the review experience, including screens for features that are still in development.

<p align="center">
  <a href="assets/media/aura-demo.mp4"><img src="assets/media/aura-highlights.webp" alt="Aura demo with sample data showing a proposed patch, the approval screen, agent activity, and the AI Trust Center" width="800"></a>
</p>

<p align="center">
  <a href="assets/media/aura-demo.mp4"><strong>Watch the full demo (1:33)</strong></a> · <a href="assets/media/aura-demo.vtt">Captions</a> · <a href="scripts/readme_media/">Recording scripts</a>
</p>

<details>
<summary>Browse the 11 screenshots</summary>

<p align="center">
  <img src="assets/logo/Main Dashboard.png" alt="Main Dashboard" width="800">
</p>

<p align="center">
  <img src="assets/logo/Vulnerability Scanner.png" alt="Vulnerability Scanner" width="800">
</p>

<p align="center">
  <img src="assets/logo/HITL Approvals.png" alt="HITL Approvals" width="800">
</p>

<p align="center">
  <img src="assets/logo/Mission Control.png" alt="Mission Control" width="800">
</p>

<p align="center">
  <img src="assets/logo/AI Trust Center.png" alt="AI Trust Center" width="800">
</p>

<p align="center">
  <img src="assets/logo/Explainability Dashboard.png" alt="Explainability Dashboard" width="800">
</p>

<p align="center">
  <img src="assets/logo/Red Team Dashboard.png" alt="Red Team Dashboard" width="800">
</p>

<p align="center">
  <img src="assets/logo/Agent Registry.png" alt="Agent Registry" width="800">
</p>

<p align="center">
  <img src="assets/logo/Autonomous Policies.png" alt="Autonomous Policies" width="800">
</p>

<p align="center">
  <img src="assets/logo/Guardrails Settings.png" alt="Guardrails Settings" width="800">
</p>

<p align="center">
  <img src="assets/logo/Platform Settings.png" alt="Platform Settings" width="800">
</p>

</details>

## What works

With the backend and its services configured, the [job server](src/agents/orchestrator_server.py) coordinates four steps.

1. **Describe the issue.** A person supplies a prompt. Aura gathers context from the configured sample project.
2. **Draft and review a patch.** The Coder proposes a change. The Reviewer examines it and can send feedback to the Coder.
3. **Check and revise.** The Validator checks the proposed Python code for syntax and structural issues. If a check fails, the Coder can try again within a fixed number of attempts.
4. **Request human review.** In the default workflow, a successful job creates an approval request. The [approval API](src/api/approval_endpoints.py) records the decision. The workflow ends there.

**What does `SKIPPED` mean?** A patch can pass static checks and reach human review without running in a sandbox. In that case, the approval request records `SKIPPED`. The reviewer still needs evidence that the patch works at runtime.

## Still in development

| Area | What remains |
| --- | --- |
| Scanner and repository input | Connect scanner findings and user-selected repositories to the agent workflow. Jobs currently start from a prompt against the sample project. |
| Sandbox testing | The sandbox templates exist. The next step is to send the generated patch to the sandbox, run tests against it, and return the results to the reviewer. |
| Autonomy policies | Connect the four autonomy levels and seven policy presets to approval decisions. The policy library is separate from the job workflow. |
| After approval | Connect the recorded decision to a pull request. Approval currently leaves the repository and deployment unchanged. |

## Architecture

The Python 3.11+ backend uses FastAPI. The [orchestrator](src/agents/agent_orchestrator.py) coordinates the agents and can call Claude through Amazon Bedrock. The [React interface](frontend/) and [TypeScript client](sdk/typescript/) live in this repository.

```mermaid
flowchart TD
    A[Written prompt and project context] --> B[Coder drafts a patch]
    B --> C[Reviewer checks the change]
    C -->|Review passes| D[Validator runs static checks]
    C -->|Feedback| B
    D -->|Revision needed| B
    D -->|Checks pass| E[Request human review]
    E --> F[Record the decision]
```

The diagram shows the default review path. Once the retry limit is reached, a failed job stops for manual attention.

- **Code context.** Aura can combine graph traversal in Amazon Neptune with similarity search in OpenSearch. The additional keyword search and three-way ranking logic remain separate from the agent workflow.
- **Additional checks.** The repository includes libraries for [reviewing output against written principles](docs/architecture-decisions/ADR-063-constitutional-ai-integration.md), [verification](docs/architecture-decisions/ADR-085-deterministic-verification-envelope.md), and [evaluating model changes](docs/architecture-decisions/ADR-088-continuous-model-assurance.md). The default workflow does not run these checks.
- **Infrastructure.** The [CloudFormation templates](deploy/cloudformation/) remain available for inspection. I’ve paused live AWS testing since shutting down the environments.

## Quick start

To preview the interface on macOS or Linux, start from the repository root with npm and a [supported Node.js version](frontend/package.json).

```bash
cd frontend
npm ci --legacy-peer-deps
VITE_DEV_MODE=true npm run dev -- --host 127.0.0.1
```

Open the local URL printed by Vite. This starts the interface only. Some screens use sample data, and others need the backend. The video uses [additional sample responses](scripts/readme_media/sample_api.py) supplied by the recording scripts.

## Tests and project history

The [October 26, 2026 assessment](docs/PROJECT_STATUS.md) recorded 411,771 lines of code across `src/` and `deploy/` and 95 architecture decisions. Pytest collected 27,161 Python tests, including tests that use simulated services. For pass and failure results, see the [individual test runs](https://github.com/aenealabs/aura/actions/workflows/code-quality.yml).

- [Agent workflow tests](tests/test_agent_orchestrator.py) · [Revision and retry tests](tests/test_agent_repair_loop.py) · [Approval tests](tests/test_approval_endpoints.py)
- [Architecture decisions](docs/architecture-decisions/) · [Autonomy policy design](docs/architecture-decisions/ADR-032-configurable-autonomy-framework.md) · [Deferred work](docs/DEFERRED_WORK_REGISTRY.md)

## Contributing and security

See the [contribution guide](CONTRIBUTING.md) for the review process. Please report security concerns privately using the [security policy](SECURITY.md).

## License

Aura’s source is available under the [Business Source License 1.1](LICENSE). The license file includes the additional use grant and specifies a change to Apache License 2.0 on March 23, 2030.
