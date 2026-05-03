#import typing
#from Curse import CurseManager



class Character:
    def __init__(self, attack_type , curse_list, uuid):
        self.hp = 100
        self.mp = 100    
        self.max_hp = 100
        self.max_mp = 100
        self.hp_recover_rate = 0
        self.mp_recover_rate = 0
        self.attack_type = attack_type
        self.curse_list = curse_list
        self.attack_damage = 5
        self.uuid = uuid

    def take_damage(self, value):
        before_hp = self.hp
        self.hp = max(0, self.hp - value)
        return value


    def update(self, attack_type, curse_list):
        self.attack_type = attack_type
        self.curse_list = curse_list

    def set_health(self, new_value):
        if new_value > 0:
            self.hp = new_value

    def set_max_health(self, new_value):
        if new_value > 0:
            self.max_hp = new_value
            
            
            
    def reset(self):
        self.hp = 100
        self.mp = 100    
        self.max_hp = 100
        self.max_mp = 100
        self.hp_recover_rate = 0
        self.mp_recover_rate = 0
        self.attack_damage = 5
        



    def to_dict(self):
        return {
            "attack_damage" : self.attack_damage,
            "hp_recover_rate" : self.hp_recover_rate, 
            "mp_recover_rate" : self.mp_recover_rate,
            "hp" : self.hp,
            "mp" : self.mp,
            "max_hp" : self.max_hp,
            "max_mp" : self.max_mp,
            "attack_type": self.attack_type,
            "curse_list": [c.to_dict() for c in self.curse_list if c is not None],
            "uuid" : self.uuid,
        }
