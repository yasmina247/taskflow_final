package com.taskflow.config;

import com.taskflow.auth.JwtService;
import com.taskflow.team.TeamService;
import io.jsonwebtoken.JwtException;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessageDeliveryException;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.stereotype.Component;

import java.security.Principal;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
public class StompAuthInterceptor implements ChannelInterceptor {
    private static final Pattern TASKS_TOPIC = Pattern.compile("^/topic/projects/(\\d+)/tasks$");

    private final JwtService jwt;
    private final TeamService team;

    public StompAuthInterceptor(JwtService jwt, TeamService team) {
        this.jwt = jwt;
        this.team = team;
    }

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor acc = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (acc == null || acc.getCommand() == null) return message;

        if (StompCommand.CONNECT.equals(acc.getCommand())) {
            String header = acc.getFirstNativeHeader("Authorization");
            if (header == null || !header.startsWith("Bearer ")) {
                throw new MessageDeliveryException("Token manquant.");
            }
            try {
                String userId = String.valueOf(jwt.parseUserId(header.substring(7)));
                acc.setUser((Principal) () -> userId);
            } catch (JwtException | IllegalArgumentException e) {
                throw new MessageDeliveryException("Token invalide.");
            }
        } else if (StompCommand.SUBSCRIBE.equals(acc.getCommand())) {
            Principal user = acc.getUser();
            String dest = acc.getDestination();
            if (user == null || dest == null) throw new MessageDeliveryException("Non authentifié.");
            Matcher m = TASKS_TOPIC.matcher(dest);
            if (!m.matches() || !team.isMember(Long.valueOf(m.group(1)), Long.valueOf(user.getName()))) {
                throw new MessageDeliveryException("Abonnement refusé.");
            }
        }
        return message;
    }
}