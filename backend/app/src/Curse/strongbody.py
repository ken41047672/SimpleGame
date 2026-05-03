from .basecurse import BaseCurse

class curse_strongbody(BaseCurse):
    
    
    def __init__(self, curse_info_dict : dict):
        _curse_id    = curse_info_dict["id"]
        _name        = curse_info_dict["name"]
        _description = curse_info_dict["description"]
        _icon_path   = curse_info_dict["icon_path"]    
        super().__init__(_curse_id, _name, _description, _icon_path)
    

    
    def affect_before_battle(self, character):    
        character.set_health(character.hp + 25)
        character.set_max_health(character.max_hp + 25)
        return self.log(character.uuid)
    
    def affect(self, character):
        pass
    
    def log(self, name):
        return f"Before battle begin, {name}'s character get 25 extra max hp from curse"