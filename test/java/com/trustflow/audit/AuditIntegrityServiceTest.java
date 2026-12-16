
package com.trustflow.audit;

import com.trustflow.domain.audit.AuditLog;
import com.trustflow.domain.user.User;
import com.trustflow.repository.AuditLogRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.lang.reflect.Field;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuditIntegrityServiceTest {

    @Mock
    private AuditLogRepository auditLogRepository;

    @InjectMocks
    private AuditIntegrityService auditIntegrityService;

    private AuditLog audit;

    @BeforeEach
    void setUp() throws Exception {
        User actor = org.mockito.Mockito.mock(User.class);
        when(actor.getUsername()).thenReturn("test-user");

        audit = new AuditLog();
        audit.setActor(actor);
        audit.setTargetId(100L);
        audit.setResult("ALLOW");
        audit.setRiskScore(10.0);
        audit.setPolicyVersion(1);
        audit.setIntegrityEvaluatedAt(
                LocalDateTime.of(2026, 10, 13, 12, 0, 0)
        );
        audit.setPreviousIntegrityHash(null);

        setField(audit, "id", 999L);

        // Generate the stored hash using the same format as the service.
        audit.setIntegrityHash(calculateHashForAudit(audit));

        when(auditLogRepository.findAllByOrderByCreatedAtDesc())
                .thenReturn(List.of(audit));
    }

    @Test
    void unchangedRecordShouldBeValid() {
        AuditIntegrityService.AuditVerificationResponse response =
                auditIntegrityService.verifyAuditLog(999L);

        assertEquals("VALID", response.status());
        assertEquals(
                audit.getIntegrityHash(),
                response.calculatedHash()
        );
    }

    @Test
    void modifiedProtectedFieldShouldBeDetectedAsTampered() {
        // Modify the in-memory record only.
        audit.setRiskScore(99.0);

        AuditIntegrityService.AuditVerificationResponse response =
                auditIntegrityService.verifyAuditLog(999L);

        assertEquals("TAMPERED", response.status());
        assertNotEquals(
                response.storedHash(),
                response.calculatedHash()
        );
        assertNotNull(response.calculatedHash());
    }

    private static String calculateHashForAudit(AuditLog audit)
            throws Exception {

        String previousHash = audit.getPreviousIntegrityHash();

        String data = audit.getActor().getUsername()
                + "|" + audit.getTargetId()
                + "|" + audit.getResult()
                + "|" + audit.getRiskScore()
                + "|" + audit.getPolicyVersion()
                + "|" + audit.getIntegrityEvaluatedAt()
                + "|" + (previousHash == null ? "" : previousHash);

        MessageDigest digest = MessageDigest.getInstance("SHA-256");

        return HexFormat.of().formatHex(
                digest.digest(data.getBytes(StandardCharsets.UTF_8))
        );
    }

    private static void setField(
            Object target,
            String fieldName,
            Object value
    ) throws Exception {

        Class<?> type = target.getClass();

        while (type != null) {
            try {
                Field field = type.getDeclaredField(fieldName);
                field.setAccessible(true);
                field.set(target, value);
                return;
            } catch (NoSuchFieldException ignored) {
                type = type.getSuperclass();
            }
        }

        throw new NoSuchFieldException(fieldName);
    }
}
