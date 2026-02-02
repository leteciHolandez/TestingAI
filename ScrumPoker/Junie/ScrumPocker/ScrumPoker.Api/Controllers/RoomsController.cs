using MediatR;
using Microsoft.AspNetCore.Mvc;
using ScrumPoker.Application.Rooms.Commands;
using ScrumPoker.Application.Rooms.Queries;
using ScrumPoker.Application.Rooms.DTOs;

namespace ScrumPoker.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RoomsController : ControllerBase
{
    private readonly IMediator _mediator;
    private const string UserIdCookieName = "ScrumPokerUserId";
    private const string UserNameCookieName = "ScrumPokerUserName";

    public RoomsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost]
    public async Task<ActionResult<Guid>> Create([FromBody] CreateRoomRequest request)
    {
        var userId = GetOrCreateUserId();
        var command = new CreateRoomCommand(request.Name, userId, request.UserName);
        var roomId = await _mediator.Send(command);
        
        SetUserCookies(userId, request.UserName);
        
        return Ok(roomId);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<RoomDto>> Get(Guid id)
    {
        var query = new GetRoomQuery(id);
        var room = await _mediator.Send(query);
        
        if (room == null)
        {
            return NotFound();
        }

        return Ok(room);
    }

    [HttpPost("{id}/join")]
    public async Task<ActionResult> Join(Guid id, [FromBody] JoinRoomRequest request)
    {
        var userId = GetOrCreateUserId();
        var command = new JoinRoomCommand(id, userId, request.UserName);
        await _mediator.Send(command);
        
        SetUserCookies(userId, request.UserName);
        
        return Ok();
    }

    [HttpPost("{id}/vote")]
    public async Task<ActionResult> Vote(Guid id, [FromBody] VoteRequest request)
    {
        var userId = GetUserId();
        if (userId == null) return Unauthorized();

        var command = new VoteCommand(id, userId.Value, request.VoteValue);
        await _mediator.Send(command);
        return Ok();
    }

    [HttpPost("{id}/reset")]
    public async Task<ActionResult> Reset(Guid id)
    {
        var userId = GetUserId();
        if (userId == null) return Unauthorized();

        var command = new ResetVotesCommand(id, userId.Value);
        await _mediator.Send(command);
        return Ok();
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(Guid id)
    {
        var userId = GetUserId();
        if (userId == null) return Unauthorized();

        var command = new DeleteRoomCommand(id, userId.Value);
        await _mediator.Send(command);
        return Ok();
    }

    private Guid GetOrCreateUserId()
    {
        if (Request.Cookies.TryGetValue(UserIdCookieName, out var userIdStr) && Guid.TryParse(userIdStr, out var userId))
        {
            return userId;
        }

        return Guid.NewGuid();
    }

    private Guid? GetUserId()
    {
        if (Request.Cookies.TryGetValue(UserIdCookieName, out var userIdStr) && Guid.TryParse(userIdStr, out var userId))
        {
            return userId;
        }

        return null;
    }

    private void SetUserCookies(Guid userId, string userName)
    {
        var options = new CookieOptions
        {
            HttpOnly = false, // Allow JS to read if needed, though we use it for backend identity
            Expires = DateTimeOffset.UtcNow.AddYears(1),
            SameSite = SameSiteMode.Lax,
            Secure = false // Set to true in production with HTTPS
        };

        Response.Cookies.Append(UserIdCookieName, userId.ToString(), options);
        Response.Cookies.Append(UserNameCookieName, userName, options);
    }
}

public record CreateRoomRequest(string Name, string UserName);
public record JoinRoomRequest(string UserName);
public record VoteRequest(string VoteValue);
