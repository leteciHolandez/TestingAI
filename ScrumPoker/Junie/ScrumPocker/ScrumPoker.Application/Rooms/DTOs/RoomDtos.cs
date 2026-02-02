using System;
using System.Collections.Generic;

namespace ScrumPoker.Application.Rooms.DTOs;

public record RoomDto(Guid Id, string Name, Guid AdminId, List<ParticipantDto> Participants);
public record ParticipantDto(Guid Id, string Name, string? CurrentVote);
