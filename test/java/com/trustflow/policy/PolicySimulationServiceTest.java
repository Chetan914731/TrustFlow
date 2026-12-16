
package com.trustflow.policy;

import com.trustflow.domain.Enums.ActionEffect;
import com.trustflow.domain.Enums.DecisionType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PolicySimulationServiceTest {

    @Mock
    private PolicyEngineService policyEngineService;

    @InjectMocks
    private PolicySimulationService policySimulationService;

    private PolicyEvaluationRequest evaluationRequest;

    @BeforeEach
    void setUp() {
        evaluationRequest = new PolicyEvaluationRequest();
        evaluationRequest.setUsername("demo");
        evaluationRequest.setResource("reports");
        evaluationRequest.setAction(
                com.trustflow.domain.Enums.ActionType.READ
        );
        evaluationRequest.setRiskClassification(
                com.trustflow.domain.Enums.RiskClassification.CRITICAL
        );
        evaluationRequest.setRiskScore(90.0);
    }

    @Test
    void simulationShouldReportChangedDecision() {
        when(policyEngineService.evaluate(evaluationRequest))
                .thenReturn(new PolicyEvaluationResult(
                        "demo",
                        "reports",
                        90.0,
                        DecisionType.DENIED,
                        List.of(new PolicyRuleResult(
                                "Critical Risk - Deny Access",
                                true,
                                "Current rule matched"
                        ))
                ));

        when(policyEngineService.evaluateWithEffectOverride(
                evaluationRequest,
                1L,
                ActionEffect.ALLOW
        )).thenReturn(new PolicyEvaluationResult(
                "demo",
                "reports",
                90.0,
                DecisionType.ALLOWED,
                List.of(new PolicyRuleResult(
                        "SIMULATION_OVERRIDE",
                        true,
                        "Temporary effect override: ALLOW"
                ))
        ));

        PolicySimulationRequest request =
                new PolicySimulationRequest();

        request.setRuleId(1L);
        request.setProposedEffect(ActionEffect.ALLOW);
        request.setEvaluationRequest(evaluationRequest);

        PolicySimulationResult result =
                policySimulationService.simulate(request);

        assertEquals(DecisionType.DENIED, result.getCurrentDecision());
        assertEquals(DecisionType.ALLOWED, result.getSimulatedDecision());
        assertTrue(result.isDecisionChanged());
        assertEquals("ALLOW", result.getProposedEffect());

        verify(policyEngineService)
                .evaluate(evaluationRequest);

        verify(policyEngineService)
                .evaluateWithEffectOverride(
                        evaluationRequest,
                        1L,
                        ActionEffect.ALLOW
                );
    }

    @Test
    void simulationShouldReportUnchangedDecision() {
        when(policyEngineService.evaluate(evaluationRequest))
                .thenReturn(new PolicyEvaluationResult(
                        "demo",
                        "reports",
                        90.0,
                        DecisionType.DENIED,
                        List.of()
                ));

        when(policyEngineService.evaluateWithEffectOverride(
                evaluationRequest,
                1L,
                ActionEffect.DENY
        )).thenReturn(new PolicyEvaluationResult(
                "demo",
                "reports",
                90.0,
                DecisionType.DENIED,
                List.of(new PolicyRuleResult(
                        "SIMULATION_OVERRIDE",
                        true,
                        "Temporary effect override: DENY"
                ))
        ));

        PolicySimulationRequest request =
                new PolicySimulationRequest();

        request.setRuleId(1L);
        request.setProposedEffect(ActionEffect.DENY);
        request.setEvaluationRequest(evaluationRequest);

        PolicySimulationResult result =
                policySimulationService.simulate(request);

        assertEquals(DecisionType.DENIED, result.getCurrentDecision());
        assertEquals(DecisionType.DENIED, result.getSimulatedDecision());
        assertFalse(result.isDecisionChanged());
        assertTrue(result.getExplanation().contains("did not change"));
    }

    @Test
    void simulationShouldRejectNullRequest() {
        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> policySimulationService.simulate(null)
        );

        assertEquals(
                "Simulation request is required",
                exception.getMessage()
        );

        verifyNoInteractions(policyEngineService);
    }

    @Test
    void simulationShouldRejectInvalidRuleId() {
        PolicySimulationRequest request =
                new PolicySimulationRequest();

        request.setRuleId(0L);
        request.setProposedEffect(ActionEffect.ALLOW);
        request.setEvaluationRequest(evaluationRequest);

        assertThrows(
                IllegalArgumentException.class,
                () -> policySimulationService.simulate(request)
        );

        verifyNoInteractions(policyEngineService);
    }

    @Test
    void simulationShouldRejectMissingEvaluationRequest() {
        PolicySimulationRequest request =
                new PolicySimulationRequest();

        request.setRuleId(1L);
        request.setProposedEffect(ActionEffect.ALLOW);

        assertThrows(
                IllegalArgumentException.class,
                () -> policySimulationService.simulate(request)
        );

        verifyNoInteractions(policyEngineService);
    }
}
